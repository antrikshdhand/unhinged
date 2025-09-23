export default function Button({ children, className = "", variant, size, ...props }) {
  const variants = {
    outline: "btn--outline",
    destructive: "btn--danger",
    ok: "btn--ok",
    primary: "btn--primary",
  };
  const cls = ["btn", variants?.[variant], className].filter(Boolean).join(" ");
  return <button className={cls} {...props}>{children}</button>;
}
