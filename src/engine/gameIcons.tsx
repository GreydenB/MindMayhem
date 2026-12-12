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
    case 'fuse-clues':
      return <Zap {...props} />;
    case 'masterpiece':
      return <Shapes {...props} />;
    case 'organic-order':
      return <Sprout {...props} />;
    case 'pet-detective':
      return <Car {...props} />;
    case 'pirate-passage':
      return <Compass {...props} />;
    case 'ruled-out':
      return <SlidersHorizontal {...props} />;

    // Speed
    case 'penguin-rally':
      return <Snowflake {...props} />;
    case 'river-ranger':
      return <Waves {...props} />;
    case 'speed-match':
      return <CopyCheck {...props} />;
    case 'speed-pack':
      return <Briefcase {...props} />;
    case 'splitting-seeds':
      return <Scissors {...props} />;

    // Memory
    case 'cognition-kitchen':
      return <ChefHat {...props} />;
    case 'follow-that-frog':
      return <Footprints {...props} />;
    case 'memory-match':
      return <Layers {...props} />;
    case 'memory-matrix':
      return <Grid3x3 {...props} />;
    case 'memory-serves':
      return <Bell {...props} />;
    case 'pinball-recall':
      return <Route {...props} />;
    case 'tidal-treasures':
      return <Shell {...props} />;
    case 'whats-my-name':
      return <UserCheck {...props} />;

    // Attention
    case 'feeling-the-beat':
      return <Activity {...props} />;
    case 'lost-in-migration':
      return <Send {...props} />;
    case 'playing-koi':
      return <Fish {...props} />;
    case 'skyrise':
      return <Building2 {...props} />;
    case 'star-search':
      return <ScanSearch {...props} />;
    case 'train-of-thought':
      return <GitBranch {...props} />;
    case 'trouble-brewing':
      return <Coffee {...props} />;

    // Flexibility
    case 'brain-shift':
      return <ArrowLeftRight {...props} />;
    case 'color-match':
      return <Palette {...props} />;
    case 'disillusion':
      return <FlipHorizontal {...props} />;
    case 'even-flow':
      return <Wind {...props} />;
    case 'space-trace':
      return <Waypoints {...props} />;

    default:
      return <Anchor {...props} />;
  }
}
