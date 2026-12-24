// Runs heavy start-up work in small pieces, giving the browser a chance to
// paint and answer taps between them.
export const nextTask = () => new Promise((resolve) => setTimeout(resolve, 0));

/** Calls each job in its own task, in order, until `stopped()` is true. */
export const runInTurn = async (jobs, stopped = () => false) => {
  for (const job of jobs) {
    await nextTask();
    if (stopped()) return;
    job();
  }
};
