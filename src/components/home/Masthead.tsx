import { Clinic } from './Clinic';
import { Introduction } from './Introduction';

export function Masthead() {
  return <Introduction clinic={<Clinic />} />;
}
