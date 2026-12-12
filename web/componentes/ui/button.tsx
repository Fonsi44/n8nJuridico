import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";

// shadcn/ui. Las variantes apuntan al tema común de la mesa y de la web pública.
const buttonVariants = cva("", {
  variants: {
    variant: { default: "boton primario", outline: "boton", ghost: "accion", link: "enlace-accion" },
    size: { default: "", sm: "compacto", lg: "grande", icon: "icono" },
  },
  defaultVariants: { variant: "default", size: "default" },
});

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
