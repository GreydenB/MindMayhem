import React from 'react';
import {
  Activity,
  Anchor,
  ArrowLeftRight,
  Bell,
  Briefcase,
  Building2,
  Car,
  ChefHat,
  Coffee,
  Compass,
  CopyCheck,
  Fish,
  FlipHorizontal,
  Footprints,
  GitBranch,
  Grid3x3,
  Layers,
  Palette,
  Route,
  ScanSearch,
  Scissors,
  Send,
  Shapes,
  Shell,
  SlidersHorizontal,
  Snowflake,
  Sprout,
  UserCheck,
  Waves,
  Waypoints,
  Wind,
  Zap,
} from 'lucide-react';

export function renderGameIcon(gameId: string, color: string, size = 22): React.ReactNode {
  const props = { size, color, strokeWidth: 2.1 };
  switch (gameId) {
    // Reasoning
    case 'breaker-box':
      return <Zap {...props} />;
    case 'shapesmith':
      return <Shapes {...props} />;
    case 'plot-line':
      return <Sprout {...props} />;
    case 'stray-dispatch':
      return <Car {...props} />;
    case 'pirates-journey':
      return <Compass {...props} />;
    case 'reasonable':
      return <SlidersHorizontal {...props} />;

    // Speed
    case 'polar-drift':
      return <Snowflake {...props} />;
    case 'wake-memory':
      return <Waves {...props} />;
    case 'snap-twin':
      return <CopyCheck {...props} />;
    case 'pack-and-fold':
      return <Briefcase {...props} />;
    case 'split-even':
      return <Scissors {...props} />;

    // Memory
    case 'sous-chef':
      return <ChefHat {...props} />;
    case 'marsh-hop':
      return <Footprints {...props} />;
    case 'shadow-trail':
      return <Layers {...props} />;
    case 'tricks-recall':
      return <Grid3x3 {...props} />;
    case 'bellhop-tally':
      return <Bell {...props} />;
    case 'ricochet':
      return <Route {...props} />;
    case 'low-tide':
      return <Shell {...props} />;
    case 'roll-call':
      return <UserCheck {...props} />;

    // Attention
    case 'pulseline':
      return <Activity {...props} />;
    case 'vanguard':
      return <Send {...props} />;
    case 'pond-watch':
      return <Fish {...props} />;
    case 'monolith':
      return <Building2 {...props} />;
    case 'oddity':
      return <ScanSearch {...props} />;
    case 'train-of-thought':
      return <GitBranch {...props} />;
    case 'steam-and-pour':
      return <Coffee {...props} />;

    // Flexibility
    case 'janus':
      return <ArrowLeftRight {...props} />;
    case 'crosswire':
      return <Palette {...props} />;
    case 'split-axis':
      return <FlipHorizontal {...props} />;
    case 'windward':
      return <Wind {...props} />;
    case 'constellations':
      return <Waypoints {...props} />;

    default:
      return <Anchor {...props} />;
  }
}
