import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../config/paths.js';

export default function AnalyticsAccessPage() {
  const navigate = useNavigate();

  return (
    <main className="notice-page">
      <section>
        <h1>Analytics access</h1>
        <p>
          Open analytics from the signed-in tenant control plane. The dashboard
          uses your signed-in session, so there is nothing to configure here.
        </p>
        <button onClick={() => navigate(ROUTES.controlPlane)}>Return to control plane</button>
      </section>
    </main>
  );
}
