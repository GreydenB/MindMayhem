interface SpriteProps {
  name: string;
  size: number | string;
  alt?: string;
}

export function Sprite({ name, size, alt = '' }: SpriteProps) {
  return (
    <img
      className="sprite"
      draggable={false}
      src={`/mini/${name}.webp`}
      style={{ width: size, height: size }}
      alt={alt}
    />
  );
}
