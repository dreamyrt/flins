// 🎄 Зірка ✦ → сніжинка ❄ у святковому режимі. Той самий рядковий стиль.
import { useFestiveActive } from './festiveMode';

export default function SparkleGlyph({ className }: { className?: string }) {
  const festive = useFestiveActive();
  return <span className={className}>{festive ? '❄' : '✦'}</span>;
}
