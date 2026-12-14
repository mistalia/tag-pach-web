import styles from "./WorldSection.module.css";

export function WorldLoading() {
  return (
    <div className={styles.loading} role="status" aria-live="polite">
      <span className={styles.loadingMark} aria-hidden="true" />
      <span>WORLD DATA LOADING</span>
    </div>
  );
}
