import { NextResponse } from "next/server";
import { GitLabClient } from "@dotcn/core";

// Sandpack-compatible dummy components (no external deps, uses CSS classes from page.tsx)
// These are simplified versions that render correctly in Sandpack preview

const SANDPACK_COMPONENTS: Record<string, { files: Record<string, string>; dependencies: string[] }> = {
  "@dotcn/primitives/button": {
    files: {
      "/components/button.tsx": `
import * as React from "react";

type ButtonVariant = "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
type ButtonSize = "default" | "sm" | "lg" | "icon";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  asChild?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  default: "btn-base btn-default",
  destructive: "btn-base btn-destructive",
  outline: "btn-base btn-outline",
  secondary: "btn-base btn-default",
  ghost: "btn-base btn-ghost",
  link: "btn-base btn-ghost",
};

const sizeClasses: Record<ButtonSize, string> = {
  default: "",
  sm: "btn-sm",
  lg: "btn-lg",
  icon: "",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "default", size = "default", asChild, ...props }, ref) => {
    const classes = [
      variantClasses[variant],
      sizeClasses[size],
      className,
    ].filter(Boolean).join(" ");
    
    return <button className={classes} ref={ref} {...props} />;
  }
);
Button.displayName = "Button";

export default Button;
`,
    },
    dependencies: [],
  },
  
  "@dotcn/primitives/input": {
    files: {
      "/components/input.tsx": `
import * as React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", ...props }, ref) => {
    return (
      <input
        className={\`input-base \${className}\`.trim()}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export default Input;
`,
    },
    dependencies: [],
  },
  
  "@dotcn/primitives/card": {
    files: {
      "/components/card.tsx": `
import * as React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}
interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}
interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}
interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}
interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}
interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className = "", ...props }, ref) => (
    <div ref={ref} className={\`card-base \${className}\`.trim()} {...props} />
  )
);
Card.displayName = "Card";

export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className = "", ...props }, ref) => (
    <div ref={ref} className={\`card-header \${className}\`.trim()} {...props} />
  )
);
CardHeader.displayName = "CardHeader";

export const CardTitle = React.forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ className = "", ...props }, ref) => (
    <h3 ref={ref} className={\`card-title \${className}\`.trim()} {...props} />
  )
);
CardTitle.displayName = "CardTitle";

export const CardDescription = React.forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ className = "", ...props }, ref) => (
    <p ref={ref} className={\`card-description \${className}\`.trim()} {...props} />
  )
);
CardDescription.displayName = "CardDescription";

export const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
  ({ className = "", ...props }, ref) => (
    <div ref={ref} className={\`card-content \${className}\`.trim()} {...props} />
  )
);
CardContent.displayName = "CardContent";

export const CardFooter = React.forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className = "", ...props }, ref) => (
    <div ref={ref} className={\`card-footer \${className}\`.trim()} {...props} />
  )
);
CardFooter.displayName = "CardFooter";

export default { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
`,
    },
    dependencies: [],
  },
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string[] }> }
) {
  const { id } = await params;
  const decodedId = Array.isArray(id) ? id.map(decodeURIComponent).join("/") : decodeURIComponent(id);
  
  // Check Sandpack-compatible primitives first
  if (SANDPACK_COMPONENTS[decodedId]) {
    const component = SANDPACK_COMPONENTS[decodedId];
    return NextResponse.json({
      id: decodedId,
      files: component.files,
      dependencies: component.dependencies,
    });
  }
  
  // Try GitLab
  const gitlabUrl = process.env.GITLAB_URL;
  const gitlabToken = process.env.GITLAB_TOKEN;
  
  if (gitlabUrl && gitlabToken) {
    // Parse: @scope/project/component or project/component
    const parts = decodedId.split("/");
    if (parts.length >= 2) {
      const componentName = parts.pop()!;
      const projectPath = parts.join("/");
      
      const client = new GitLabClient({ baseUrl: gitlabUrl, token: gitlabToken });
      
      try {
        const component = await client.getComponent(projectPath, componentName);
        
        if (component) {
          const files: Record<string, string> = {};
          
          for (const file of component.files) {
            if (file.content) {
              files[`/${file.path}`] = file.content;
            }
          }
          
          return NextResponse.json({
            id: decodedId,
            files,
            dependencies: component.dependencies || [],
          });
        }
      } catch (error) {
        console.error(`Failed to fetch ${decodedId}:`, error);
      }
    }
  }
  
  return NextResponse.json({ error: "Component not found" }, { status: 404 });
}
