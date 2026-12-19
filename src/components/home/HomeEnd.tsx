import { LookForm } from '@/components/look/LookForm';
import s from './HomeEnd.module.css';

export function FirstLook() {
  return (
    <section className="paper" aria-labelledby="look-h" data-theme="light">
      <div className="container">
        <div className={s.look}>
          <div>
            <h2 id="look-h">A first look at your site</h2>
            <p>I built this tool to check one public page for search details, mobile settings, booking links and tracking tags.</p>
          </div>
          <LookForm track="home-look" />
        </div>
      </div>
    </section>
  );
}
