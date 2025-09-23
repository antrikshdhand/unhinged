export function Card({ className = "", ...props }) {
  return <div className={["card", className].join(" ")} {...props} />;
}
export function CardContent({ className = "", ...props }) {
  return <div className={className} {...props} />;
}
export default Card;
