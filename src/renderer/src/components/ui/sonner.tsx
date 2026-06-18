import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"
import { useSettingsStore } from "@/stores/settings-store"
import { cn } from "@/lib/utils"

const Toaster = ({ ...props }: ToasterProps) => {
  const settings = useSettingsStore((state) => state.settings)
  const theme = settings?.theme ?? "system"

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      visibleToasts={1}
      style={
        {
          top: "80px",
        } as React.CSSProperties
      }
      icons={{
        success: (
          <IconContainer icon={CircleCheckIcon} variant="success" />
        ),
        info: (
          <IconContainer icon={InfoIcon} variant="info" />
        ),
        warning: (
          <IconContainer icon={TriangleAlertIcon} variant="warning" />
        ),
        error: (
          <IconContainer icon={OctagonXIcon} variant="error" />
        ),
        loading: (
          <IconContainer icon={Loader2Icon} variant="loading" />
        ),
      }}
      toastOptions={{
        classNames: {
          toast: "group-[.toaster]:bg-popover/85 group-[.toaster]:backdrop-blur-md group-[.toaster]:text-popover-foreground group-[.toaster]:border-border/40 group-[.toaster]:rounded-lg group-[.toaster]:shadow-lg group-[.toaster]:font-sans group-[.toaster]:py-4 group-[.toaster]:pr-4 group-[.toaster]:!pl-[72px] group-[.toaster]:gap-3",
          title: "group-[.toast]:text-sm group-[.toast]:font-semibold group-[.toast]:text-foreground",
          description: "group-[.toast]:text-xs group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground group-[.toast]:rounded-[4px] group-[.toast]:text-xs group-[.toast]:font-medium",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground group-[.toast]:rounded-[4px] group-[.toast]:text-xs group-[.toast]:font-medium",
        },
      }}
      {...props}
    />
  )
}

const IconContainer = ({
  icon: Icon,
  variant
}: {
  icon: React.ComponentType<{ className?: string }>
  variant: 'success' | 'info' | 'warning' | 'error' | 'loading'
}) => {
  const colors = {
    success: { bg: "bg-success/10", text: "text-success" },
    info: { bg: "bg-info/10", text: "text-info" },
    warning: { bg: "bg-warning/10", text: "text-warning" },
    error: { bg: "bg-destructive/10", text: "text-destructive" },
    loading: { bg: "bg-primary/10", text: "text-primary" },
  }

  const { bg, text } = colors[variant]

  return (
    <div className={cn("flex size-8 items-center justify-center rounded-lg aspect-square", bg)}>
      <Icon className={cn("size-4.5", text, variant === "loading" && "animate-spin")} />
    </div>
  )
}

export { Toaster }
