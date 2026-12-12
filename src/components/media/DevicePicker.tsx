import s from './DevicePicker.module.css';

export function DevicePicker({ name }: { name: string }) {
  return (
    <fieldset className={s.devices}>
      <legend className="sr-only">Screen size</legend>
      <label>
        <input type="radio" name={name} value="mobile" className="sr-only" defaultChecked />
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M11 19h2" /></svg>
        <span className="sr-only">Mobile</span>
      </label>
      <label>
        <input type="radio" name={name} value="desktop" className="sr-only" />
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2" /><path d="M12 17v4m-5 0h10" /></svg>
        <span className="sr-only">Desktop</span>
      </label>
    </fieldset>
  );
}
