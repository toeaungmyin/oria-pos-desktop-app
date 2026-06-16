import { z } from 'zod'
import type {
  StoreCategoryPayload,
  UpdateCategoryPayload,
  CategoryDTO,
  CategoryIndexPayload,
  PaginatedCategories
} from '@shared/category/types'
import {
  storeCategorySchema,
  updateCategorySchema,
  categoryIdSchema
} from '@shared/category/schemas'
import type { ICategoryRepository } from './category.repository'

export class ValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

export class CategoryNotFoundError extends Error {
  constructor(id: string) {
    super(`Category with id ${id} was not found.`)
    this.name = 'CategoryNotFoundError'
  }
}

export class CategoryNameAlreadyExistsError extends Error {
  constructor(name: string) {
    super(`A category with name "${name}" already exists.`)
    this.name = 'CategoryNameAlreadyExistsError'
  }
}

export class ParentCategoryNotFoundError extends Error {
  constructor(id: string) {
    super(`Parent category with id ${id} was not found.`)
    this.name = 'ParentCategoryNotFoundError'
  }
}

export class CircularCategoryReferenceError extends Error {
  constructor() {
    super('Cannot set a descendant or the category itself as the parent category.')
    this.name = 'CircularCategoryReferenceError'
  }
}

export class CategoryNotEmptyError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CategoryNotEmptyError'
  }
}

/** Application transactional logic for category lifecycle operations. */
export class CategoryService {
  constructor(private readonly categoryRepository: ICategoryRepository) {}

  async index(payload?: CategoryIndexPayload): Promise<PaginatedCategories> {
    const { records, total } = await this.categoryRepository.findAll(payload)
    const dtos = records.map((cat) => cat.toDTO())
    return {
      categories: dtos,
      total,
      page: payload?.page ?? 1,
      pageSize: payload?.pageSize ?? 10
    }
  }

  async show(id: string): Promise<CategoryDTO> {
    const parsed = this.parse(categoryIdSchema, { id })
    const category = await this.categoryRepository.findById(parsed.id)

    if (!category) {
      throw new CategoryNotFoundError(parsed.id)
    }

    return category.toDTO()
  }

  async store(payload: StoreCategoryPayload): Promise<CategoryDTO> {
    const input = this.parse(storeCategorySchema, payload)
    const name = input.name.trim()

    // 1. Check for duplicate name
    const existing = await this.categoryRepository.findByName(name)
    if (existing) {
      throw new CategoryNameAlreadyExistsError(name)
    }

    // 2. If parent_id is supplied, verify it exists
    if (input.parent_id) {
      const parent = await this.categoryRepository.findById(input.parent_id)
      if (!parent) {
        throw new ParentCategoryNotFoundError(input.parent_id)
      }
    }

    const category = await this.categoryRepository.create({
      name,
      parent_id: input.parent_id
    })

    return category.toDTO()
  }

  async update(payload: UpdateCategoryPayload): Promise<CategoryDTO> {
    const input = this.parse(updateCategorySchema, payload)
    const existing = await this.categoryRepository.findById(input.id)

    if (!existing) {
      throw new CategoryNotFoundError(input.id)
    }

    // 1. Check for duplicate name if name is changing
    if (input.name !== undefined) {
      const name = input.name.trim()
      const nameOwner = await this.categoryRepository.findByName(name)
      if (nameOwner && nameOwner.id !== input.id) {
        throw new CategoryNameAlreadyExistsError(name)
      }
    }

    // 2. Check for cycles and parent validity if parent_id is changing
    if (input.parent_id !== undefined) {
      if (input.parent_id === input.id) {
        throw new CircularCategoryReferenceError()
      }

      if (input.parent_id) {
        const parent = await this.categoryRepository.findById(input.parent_id)
        if (!parent) {
          throw new ParentCategoryNotFoundError(input.parent_id)
        }

        const hasCycle = await this.detectParentCycle(input.id, input.parent_id)
        if (hasCycle) {
          throw new CircularCategoryReferenceError()
        }
      }
    }

    const category = await this.categoryRepository.update(input.id, {
      name: input.name,
      parent_id: input.parent_id
    })

    return category.toDTO()
  }

  async delete(id: string): Promise<void> {
    const parsed = this.parse(categoryIdSchema, { id })
    const existing = await this.categoryRepository.findById(parsed.id)

    if (!existing) {
      throw new CategoryNotFoundError(parsed.id)
    }

    // Check if it has active child categories
    const hasChildren = await this.categoryRepository.hasActiveChildren(parsed.id)
    if (hasChildren) {
      throw new CategoryNotEmptyError('Cannot delete category because it has subcategories.')
    }

    // Check if it has active products
    const hasProducts = await this.categoryRepository.hasActiveProducts(parsed.id)
    if (hasProducts) {
      throw new CategoryNotEmptyError('Cannot delete category because it has associated products.')
    }

    await this.categoryRepository.delete(parsed.id)
  }

  private async detectParentCycle(categoryId: string, proposedParentId: string): Promise<boolean> {
    let currentId: string | null = proposedParentId
    while (currentId) {
      if (currentId === categoryId) {
        return true
      }
      const parentCategory = await this.categoryRepository.findById(currentId)
      currentId = parentCategory?.parent_id ?? null
    }
    return false
  }

  private parse<TSchema extends z.ZodTypeAny>(schema: TSchema, data: unknown): z.infer<TSchema> {
    const result = schema.safeParse(data)

    if (!result.success) {
      const message = result.error.issues.map((issue) => issue.message).join(' ')
      throw new ValidationError(message)
    }

    return result.data
  }
}
