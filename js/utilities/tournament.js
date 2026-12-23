document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-split-popup]');
  if (!trigger) return;

  window.splitPopup.open({
    left: {
      title: 'Read Tournaments',
      subtitle: 'Algorithms compete for the fewest reads from the main array.',
      desc: 'Read Mode',
      onClick: () => openTournamentWizard('read')
    },
    right: {
      title: 'Write Tournaments',
      subtitle: 'Algorithms compete for the fewest writes to the main array.',
      desc: 'Write Mode',
      onClick: () => openTournamentWizard('write')
    }
  });
});

function openTournamentWizard(mode) {
  const isWrite = mode === 'write';
  window.setupBounds = { min: 8, max: 512, step: 8 };

  launchSetup({
    steps: [
      {
        id: 'name',
        summaryLabel: 'Tournament Name',
        title: isWrite ? 'Write Tournament' : 'Read Tournament',
        subtitle: isWrite
          ? 'Algorithms compete for the fewest writes to the main array.'
          : 'Algorithms compete for the fewest reads from the main array.',
        type: 'input',
        placeholder: 'e.g. Grand Sorting Cup',
        required: true
      },
      {
        id: 'bars',
        summaryLabel: 'Bar Count',
        title: 'Set bar count',
        subtitle: 'Must be a multiple of 8 between 8 and 512.',
        type: 'number',
        defaultValue: 64,
        required: true
      },
      {
        id: 'format',
        summaryLabel: 'Format',
        title: 'Select tournament format',
        type: 'select',
        required: true,
        options: [
          { value: 1, label: 'Single Elimination', desc: 'Head-to-head knockout rounds' },
          { value: 2, label: 'Round Robin', desc: 'Every algorithm plays every other' }
        ]
      },
      {
        id: 'algorithms',
        summaryLabel: 'Algorithms',
        title: 'Select competitors',
        type: 'multi',
        required: true,
        options: [
          { value: 'quick', label: 'Quick Sort', desc: 'Pivot partitioning' },
          { value: 'merge', label: 'Merge Sort', desc: 'Recursive divide and conquer' },
          { value: 'heap', label: 'Heap Sort', desc: 'Binary heap extraction' }
        ]
      },
      {
        id: 'delay',
        summaryLabel: 'Step Delay',
        title: 'Adjust animation delay',
        type: 'range',
        rangeLabel: 'Speed',
        min: 1,
        max: 100,
        step: 1,
        defaultValue: 15,
        unit: 'ms'
      },
      {
        id: 'review',
        title: 'Review tournament settings',
        subtitle: 'Confirm your configuration before starting.',
        type: 'summary'
      }
    ],
    onComplete: (results) => {
      const tournament = new Tournament({
        mode,
        ...results,
        datasets: ['random', 'nearly-sorted', 'reversed', 'few-unique'],
        tiebreakPolicy: 'seeded'
      }).start();

      window.currentTournament = tournament;
      runTournamentLoop(tournament);
    }
  });
}

async function runTournamentLoop(tournament) {
  while (tournament.status === 'running') {
    const match = tournament.getNextMatch();
    if (!match) break;

    const baseArray = generateDataset(match.dataset, tournament.barCount);

    const metricsA = await runYourSortVisualizer(match.a, [...baseArray], tournament.delay);
    const metricsB = await runYourSortVisualizer(match.b, [...baseArray], tournament.delay);

    tournament.recordMatch(metricsA, metricsB);
  }

  if (tournament.status === 'completed') {
    console.table(tournament.getLeaderboard());
  }
}
const tournament = new Tournament({
  mode,
  ...results,
  validAlgorithms: ['quick', 'merge', 'heap'],
  datasets: ['random', 'nearly-sorted', 'reversed', 'few-unique'],
  seed: 42,
  tiebreakPolicy: TIEBREAK_POLICIES.SEED_ORDER
}).start();

while (tournament.status === 'running') {
  const match = tournament.getNextMatch();
  if (!match) break;

  const metricsA = await runYourSortVisualizer(match.a, tournament.getMatchDataset(match), tournament.delay);
  const metricsB = await runYourSortVisualizer(match.b, tournament.getMatchDataset(match), tournament.delay);

  tournament.recordMatch(metricsA, metricsB);
}