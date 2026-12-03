// Quadro de rolagem compartilhado: uma escuta de scroll/resize e um único
// requestAnimationFrame para toda a página. Em cada quadro, todas as leituras
// de layout (read) acontecem antes de todas as escritas (write), evitando
// recálculos de layout intercalados entre as cenas.

export interface ScrollMetrics {
  scrollY: number;
  viewport: number;
  maxScroll: number;
}

interface Job<T> {
  read: (metrics: ScrollMetrics) => T;
  write: (value: T, metrics: ScrollMetrics) => void;
}

const jobs = new Set<Job<unknown>>();
let frame = 0;

function run() {
  frame = 0;
  const viewport = innerHeight;
  const metrics: ScrollMetrics = {
    scrollY: scrollY,
    viewport,
    maxScroll: document.documentElement.scrollHeight - viewport,
  };
  const list = [...jobs];
  const values = list.map((job) => job.read(metrics));
  list.forEach((job, i) => job.write(values[i], metrics));
}

/** Agenda um quadro (rolagem, redimensionamento ou mudança de preferência). */
export function requestScrollFrame() {
  if (!frame && jobs.size) frame = requestAnimationFrame(run);
}

/**
 * Registra uma cena: `read` mede (sem escrever no DOM) e `write` aplica.
 * Roda uma vez logo após registrar. Devolve a função de remoção.
 */
export function onScrollFrame<T>(
  read: Job<T>["read"],
  write: Job<T>["write"],
): () => void {
  const job = { read, write } as Job<unknown>;
  if (jobs.size === 0) {
    addEventListener("scroll", requestScrollFrame, { passive: true });
    addEventListener("resize", requestScrollFrame);
  }
  jobs.add(job);
  requestScrollFrame();
  return () => {
    jobs.delete(job);
    if (jobs.size > 0) return;
    removeEventListener("scroll", requestScrollFrame);
    removeEventListener("resize", requestScrollFrame);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}
