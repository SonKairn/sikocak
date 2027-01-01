import { Cake, Heart, GraduationCap, Gem, Users, Flower2, Sparkles, type LucideIcon } from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  cake: Cake,
  heart: Heart,
  graduation: GraduationCap,
  rings: Gem,
  users: Users,
  flower: Flower2,
  sparkles: Sparkles,
};

export function MomentGlyph({ name, className = 'h-5 w-5' }: { name: string; className?: string }) {
  const Icon = MAP[name] || Sparkles;
  return <Icon className={className} strokeWidth={1.6} aria-hidden="true" />;
}
