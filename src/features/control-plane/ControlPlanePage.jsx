import LegacyFrame from '../../shared/components/LegacyFrame.jsx';
import { STATIC_PAGES } from '../../config/paths.js';

export default function ControlPlanePage() {
  return <LegacyFrame src={STATIC_PAGES.controlPlane} title="GateKeeper control plane" />;
}
