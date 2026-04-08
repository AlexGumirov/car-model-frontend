interface LoadingProps {
  text?: string;
}

export default function Loading({ text = "Загрузка..." }: LoadingProps) {
  return <div className="state state--loading">{text}</div>;
}