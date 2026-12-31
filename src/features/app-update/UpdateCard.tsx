import { ControlledUpdateCard } from './ControlledUpdateCard';
import { useUpdateControls } from './useUpdateControls';

export function UpdateCard(props: { place: 'menu' | 'page' }) {
  return <ControlledUpdateCard {...props} {...useUpdateControls()} />;
}
