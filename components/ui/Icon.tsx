const paths = {
  play: "M6 4v16l14-8z",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  link: "M9 14l6-6m-6 1 4-4a4.5 4.5 0 0 1 6 7l-3 3m-1 0-4 4a4.5 4.5 0 0 1-6-7l3-3",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M20 4l-2 2M6 18l-2 2",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  diagonal: "M5 19 19 5M5 5h14v14",
  menu: "M2 8h20M2 16h20",
  close: "M5 5l14 14M19 5 5 19",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 6v6l4 2",
  moon: "M21.5 14A10 10 0 0 1 10 2.5 10 10 0 1 0 21.5 14ZM17 2v6M14 5h6",
  chart: "M3 20v-6m6 6V9m6 11v-8m6 8V4",
  team: "M9 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM1 21a8 7 0 0 1 16 0M16 3a4.5 4.5 0 0 1 0 9m2 2q5 2 5 7",
};
export function Icon({ name, className = "" }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
