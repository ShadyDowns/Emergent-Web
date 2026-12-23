const en = {
  /* ---------------- common ---------------- */
  'common.skip': 'Skip to the native run',
  'common.close': 'Close',
  'common.cancel': 'Cancel',
  'common.yes': 'yes',
  'common.no': 'no',
  'common.backLive': 'Back to live',
  'common.loading': 'Loading experiment…',

  /* ---------------- brand / navigation ---------------- */
  'brand.name': 'EMERGENT STRUCTURES',
  'brand.tag': 'ΔL RESEARCH INTERFACE',
  'nav.emerge': 'Native run',
  'nav.lab': 'Laboratory',
  'nav.atlas': 'Atlas',
  'nav.docs': 'Documentation',
  'nav.discussion': 'Discussion',
  'nav.menu': 'Menu',

  /* ---------------- native run ---------------- */
  'emerge.index': '01 / NATIVE RUN',
  'emerge.title': 'Emergence in real time',
  'emerge.lede':
    'Nothing to set up. A native run starts on its own when the page opens: signed topologies are derived from earlier ones and every unseen 20-step ΔL trace becomes a new behaviour class. The default sweep merges discoveries across consecutive seeds.',
  'emerge.algorithm':
    'DETERMINISTIC NATIVE RUN · MERGED ACROSS CONSECUTIVE SEEDS · SAME LOCAL RULE AS ΔL EMERGENCE LAB v0.1 · 20 STEPS',
  'emerge.algorithmSingle':
    'DETERMINISTIC NATIVE RUN · ONE SEED · SAME LOCAL RULE AS ΔL EMERGENCE LAB v0.1 · 20 STEPS · SEEDED',
  'emerge.disclaimerTitle': 'What “emerged” means here',
  'emerge.disclaimer':
    'Each class is a trace the run has not seen before, derived from an earlier topology. Across seeds, classes are merged by identical trace; the seed only changes which candidate topologies are drawn and mutated, never the local rule. “Familiar”, “composite” and “frontier” are judgements relative to a small built-in catalogue — not a claim that mathematics has never seen the pattern. No new ΔL law is added.',
  'emerge.mode.aria': 'Run mode',
  'emerge.mode.label': 'MODE',
  'emerge.mode.sweep': 'Across seeds',
  'emerge.mode.single': 'One seed',
  'emerge.modeNote.sweep':
    'Each seed contributes up to {quota} new classes, then the sweep moves to the next consecutive seed. Classes are merged across seeds by identical ΔL; a seed only changes which topologies are drawn and mutated.',
  'emerge.modeNote.single':
    'One fixed seed reproduces one search path. Switch to Across seeds to merge classes over consecutive seeds.',
  'emerge.controls.pause': 'Pause',
  'emerge.controls.resume': 'Resume',
  'emerge.controls.restart': 'Restart',
  'emerge.controls.newRun': 'New run',
  'emerge.controls.seed': 'SEED',
  'emerge.controls.baseSeed': 'START SEED',
  'emerge.controls.useSeed': 'Run seed',
  'emerge.controls.pace': 'PACE',
  'emerge.controls.copyLink': 'Copy run link',
  'emerge.controls.exportMd': 'Export .md',
  'emerge.controls.exportJson': 'Export .json',
  'emerge.pace.slow': 'Calm',
  'emerge.pace.normal': 'Normal',
  'emerge.pace.fast': 'Fast',
  'emerge.pace.rapid': 'Rapid',
  'emerge.stats.classes': 'BEHAVIOUR CLASSES',
  'emerge.stats.tests': 'TOPOLOGIES TESTED',
  'emerge.stats.frontier': 'FRONTIER FORMS',
  'emerge.stats.reference': 'REFERENCE MATCHES',
  'emerge.stats.novelty': 'NEW CLASSES / TEST',
  'emerge.stats.generation': 'DEEPEST DESCENT',
  'emerge.stats.seeds': 'SEEDS IN SWEEP',
  'emerge.stats.currentSeed': 'CURRENT SEED',
  'emerge.stats.seedsTitle':
    'Sweep from start seed {start}: each seed contributes up to {quota} new classes, then moves to the next consecutive seed.',
  'emerge.stats.referenceTitle':
    'Matches one of the {total} behaviour classes in Behaviorální ekvivalence.txt (ΔL Emergence Lab v0.2 output)',
  'emerge.now.kicker': 'LATEST EMERGENCE',
  'emerge.now.title': 'Class',
  'emerge.now.graphLabel': 'CURRENT TOPOLOGY · SOURCE 0 → OUTPUT n−1',
  'emerge.now.sparkLabel': 'ΔL TRACE OVER 20 STEPS',
  'emerge.now.lineage': 'HOW IT WAS DERIVED',
  'emerge.now.openLab': 'Open in Laboratory',
  'emerge.now.derived': 'From class #{parent} · generation {gen} — {mutation}',
  'emerge.now.ancestor': 'Ancestor topology — {mutation}',
  'emerge.now.meta': '{n} nodes · {edges} edges · generation {gen} · first seen at test {test}',
  'emerge.now.graphAria': 'Topology with {n} nodes and {edges} edges: {topology}',
  'emerge.now.sparkAria': 'ΔL trace over 20 steps: {values}',
  'emerge.now.countSweep': 'Topologies in this run: {count} · discovered in seed {seed}',
  'emerge.seeds.one': '1 seed',
  'emerge.seeds.few': '{count} seeds',
  'emerge.seeds.many': '{count} seeds',
  'emerge.card.class': 'Class',
  'emerge.card.delta': 'ΔL',
  'emerge.card.L': 'L',
  'emerge.card.motif': 'Motif',
  'emerge.card.examples': 'Example topologies',
  'emerge.card.topologies': 'Topologies in this run: {count}',
  'emerge.card.new': 'NEW',
  'emerge.card.ref': 'Reference #{id}',
  'emerge.card.refTitle': 'Same ΔL trace as class {id} in Behaviorální ekvivalence.txt',
  'emerge.card.open': 'Open in Lab',
  'emerge.card.firstSeen': 'first seen at test {n}',
  'emerge.card.firstSeed': 'first seed {seed}',
  'emerge.card.seedsTitle': 'Distinct seeds that have produced this ΔL trace so far',
  'emerge.card.lineage': 'from class #{parent} · gen {gen}',
  'emerge.card.ancestor': 'root ancestor',
  'emerge.card.exampleTitle': 'Open this topology in the Laboratory',
  'emerge.tier.familiar': 'Familiar',
  'emerge.tier.composite': 'Composite',
  'emerge.tier.frontier': 'Frontier',
  'emerge.filter.all': 'All',
  'emerge.filter.familiar': 'Familiar',
  'emerge.filter.composite': 'Composite',
  'emerge.filter.frontier': 'Frontier',
  'emerge.filter.reference': 'In reference',
  'emerge.sort.label': 'SORT',
  'emerge.sort.newest': 'Newest first',
  'emerge.sort.oldest': 'Oldest first',
  'emerge.sort.largest': 'Largest class first',
  'emerge.feed.kicker': 'STREAM OF EMERGED CLASSES',
  'emerge.feed.title': 'Emerged behaviour classes',
  'emerge.feed.note':
    'Twenty-step ΔL at the output, accumulated L, a repeatable motif and up to eight example topologies. In Across seeds mode each class shows how many seeds have produced it so far. Click any topology to inspect it in the Laboratory.',
  'emerge.feed.empty': 'No class matches this filter yet. Let the run continue.',
  'emerge.feed.emptyReference':
    'No reference match yet. A match is recognised when the run reproduces a trace from Behaviorální ekvivalence.txt.',
  'emerge.mutation.root': '{name} preset',
  'emerge.mutation.flip': 'flip the polarity of {edge} to {sign}',
  'emerge.mutation.retarget': 'retarget edge {u}→{from} to {u}→{to}',
  'emerge.mutation.add': 'add edge {edge} ({sign})',
  'emerge.mutation.remove': 'remove edge {edge} ({sign})',
  'emerge.mutation.reverse': 'reverse edge {edge} ({sign})',
  'emerge.mutation.grow': 'append node {node} as the new output: {edge} ({sign})',
  'emerge.mutation.flipPair': 'flip the polarity of {list}',
  'emerge.behavior.zero': 'zero response — complete cancellation',
  'emerge.behavior.impulseDirect': 'direct impulse (+1)',
  'emerge.behavior.invertDirect': 'sign inversion (−1)',
  'emerge.behavior.impulseScaled': 'scaled impulse (×{value})',
  'emerge.behavior.delay': 'pure delay (impulse at step {steps})',
  'emerge.behavior.delayedInvert': 'delayed inversion (step {steps}, ×−1)',
  'emerge.behavior.delayedScaled': 'delayed impulse (step {steps}, ×{value})',
  'emerge.behavior.constant': 'constant output ({value})',
  'emerge.behavior.period2Pulse': 'alternating pulses (period 2)',
  'emerge.behavior.period2Oscillation': 'zero-mean oscillation (period 2)',
  'emerge.behavior.periodic': 'cycle of period {period}',
  'emerge.behavior.longPeriod': 'long cycle of period {period}',
  'emerge.behavior.geometric': 'geometric growth (ratio {ratio})',
  'emerge.behavior.geometricAlternating': 'alternating geometric growth (ratio −{ratio})',
  'emerge.behavior.linear': 'linear drift (slope {slope}, start {start})',
  'emerge.behavior.quadratic': 'quadratic growth (second difference {secondDiff})',
  'emerge.behavior.finite': 'finite response (settles after {steps} steps)',
  'emerge.behavior.finiteLong': 'long finite response (settles after {steps} steps)',
  'emerge.behavior.step': 'short transient, then period-{period} tail',
  'emerge.behavior.transient': 'long transient, then period-{period} tail',
  'emerge.behavior.fibonacci': 'Fibonacci-type recurrence (aₙ = aₙ₋₁ + aₙ₋₂)',
  'emerge.behavior.padovan': 'Padovan-type recurrence (aₙ = aₙ₋₂ + aₙ₋₃)',
  'emerge.behavior.recurrence': 'order-{order} linear recurrence (coefficients: {coeffs})',
  'emerge.behavior.sparse': 'sparse trace ({count} nonzero steps)',
  'emerge.behavior.frontier': 'unclassified in the built-in catalogue',
  'emerge.export.mdTitle': 'native run',
  'emerge.export.mdIntro':
    'Deterministic native run · seed `{seed}` · classes: {classes} · topologies tested: {tests} · reference matches: {hits}/{total}.',
  'emerge.export.sweepTitle': 'native sweep across seeds',
  'emerge.export.sweepIntro':
    'Deterministic native sweep across consecutive seeds from `{seed}` · seeds swept: {seeds} · classes: {classes} · topologies tested: {tests} · reference matches: {hits}/{total}.',
  'emerge.export.seed': 'seed',
  'emerge.export.classHeading': 'Class {id} — {count} topologies in this run',
  'emerge.export.motif': 'motif',
  'emerge.export.behavior': 'behaviour',
  'emerge.export.origin': 'origin',
  'emerge.toast.linkCopied': 'Run link copied.',
  'emerge.toast.linkFailed':
    'Could not copy the link automatically. The address bar holds the shareable URL for this run.',
  'emerge.toast.seedStarted': 'Native run restarted with seed {seed}.',
  'emerge.toast.sweepSeedStarted': 'Sweep restarted from start seed {seed}.',
  'emerge.toast.newRun': 'New native run started with seed {seed}.',
  'emerge.toast.sweepNew': 'New sweep started from seed {seed}.',
  'emerge.toast.restarted': 'Native run restarted from the same seed.',
  'emerge.toast.sweepRestarted': 'Sweep restarted from the same start seed.',
  'emerge.toast.modeSweep': 'Sweep across seeds started from seed {seed}.',
  'emerge.toast.modeSingle': 'Single-seed run started with seed {seed}.',
  'emerge.toast.mdExported': 'Native run exported as Markdown.',
  'emerge.toast.jsonExported': 'Native run exported as JSON.',

  /* ---------------- hero ---------------- */
  'hero.eyebrow': 'EMERGENCE RESEARCH INTERFACE',
  'hero.status': 'DEMO CORE · ONLINE',
  'hero.subtitle': 'Exploring mathematical structures emerging from elementary change.',
  'hero.text':
    'What if mathematical operations were not the starting point, but the result of something simpler? Explore a system built from elementary increments and decrements. Observe its structures, investigate their behavior, and discover what emerges.',
  'hero.enter': 'ENTER LABORATORY',
  'hero.atlas': 'EXPLORE THE ATLAS',
  'hero.discussion': 'JOIN THE DISCUSSION',
  'hero.metaPositive': 'increment',
  'hero.metaNegative': 'decrement',
  'hero.metaCycle': 'closed chains highlighted',
  'hero.metaCrossing': 'intersections marked',
  'hero.sideNote': 'deterministic local rules · no hidden randomness',
  'hero.scroll': 'SCROLL TO OBSERVE',

  /* ---------------- principles band ---------------- */
  'principles.observe.title': 'Observe',
  'principles.observe.text':
    'Every elementary change is visible. Follow the impulse through nodes and edges, one tick at a time.',
  'principles.experiment.title': 'Experiment',
  'principles.experiment.text':
    'Inject your own structure, change local parameters, repeat a run from the same seed.',
  'principles.verify.title': 'Verify',
  'principles.verify.text':
    'Compare topology and behaviour. Check whether a pattern is already catalogued before calling it new.',
  'principles.noteLabel': 'RESEARCH POSTURE',
  'principles.note':
    'This interface does not argue for prepared conclusions. It is a place to observe, experiment, compare, verify and discover — with an explicit research caution attached to every classification.',

  /* ---------------- laboratory ---------------- */
  'lab.index': '02 / LABORATORY',
  'lab.title': 'A laboratory for emerging structure',
  'lab.lede':
    'A deterministic simulation bench for elementary +ΔL and −ΔL changes. Run the step loop, read the network, inspect any node, and check what the atlas can — or cannot — recognise.',
  'lab.algorithm': 'ΔL NETWORK v0.1 · V8D RELATIONAL FRAMES v0.10 · REFERENCE PORTS',
  'lab.controls': 'Experiment controls',
  'lab.start': 'START',
  'lab.pause': 'PAUSE',
  'lab.step': 'STEP',
  'lab.reset': 'RESET',
  'lab.random': 'RANDOM',
  'lab.speed': 'Speed',
  'lab.keyboardHint': 'SPACE = one elementary step (outside text fields)',
  'lab.mode': 'Mechanism mode',
  'lab.modeNetwork': 'ΔL Network',
  'lab.modeV8D': 'V8D Frames',
  'lab.modeBadgeNetwork': 'NETWORK v0.1',
  'lab.modeBadgeV8D': 'V8D v0.10',
  'lab.stageModeNetwork': 'ΔL NETWORK · v0.1',
  'lab.stageModeV8D': 'V8D RELATIONAL FRAMES · v0.10',
  'lab.nodes': 'Nodes',
  'lab.edges': 'Signed edges',
  'lab.customStructure': 'Initial structure (optional)',
  'lab.customHelp': 'Edge DSL: 0>1:+; 1>2:-; 2>1:+ — node 0 is the input, the highest node is the output.',
  'lab.applyStructure': 'Apply structure',
  'lab.chains': 'Chains',
  'lab.length': 'Segments per chain',
  'lab.wi': 'wI',
  'lab.chi': 'χ',
  'lab.eta': 'η tie preference',
  'lab.etaHint': 'Keeps the current local action when agreement scores tie.',
  'lab.v8dHint': 'Each segment holds a sign and one of 24 local frame orientations. The field H combines neighbours, intersections and chirality.',
  'lab.seed': 'Seed',
  'lab.apply': 'Apply',
  'lab.seedHint': 'Used for generated structures and V8D frames. The prepared examples do not depend on it.',
  'lab.applyParams': 'Apply parameters',
  'lab.generatorTitle': 'Generate a random structure from seed',
  'lab.generatorHint': 'Uses the nodes, edges and seed above. It replaces the structure written in the text field.',
  'lab.generate': 'Generate structure',
  'lab.copyLink': 'Copy experiment link',
  'lab.export': 'Export JSON',
  'lab.exportJson': 'Export results as JSON',
  'lab.provenanceNote':
    'Runs are deterministic. Parameters are encoded in the shareable link. No server or paid API is involved.',
  'lab.fit': 'Fit',
  'lab.resetView': 'Reset view',
  'lab.stageHint': 'drag to pan · wheel or pinch to zoom · click a node · double-click to fit',
  'lab.stageHintV8D': 'drag to rotate · shift+drag to pan · wheel or pinch to zoom · click a segment',
  'lab.legendPositive': '+ΔL contribution',
  'lab.legendNegative': '−ΔL contribution',
  'lab.legendMerge': 'merge node',
  'lab.legendCrossing': 'edge crossing',
  'lab.legendCycle': 'cycle node / edge',
  'lab.hudStep': 'Step',
  'lab.hudNodes': 'Nodes',
  'lab.hudChains': 'Chains',
  'lab.hudEdges': 'Edges',
  'lab.hudFrames': 'Frames',
  'lab.hudPeriod': 'Period',
  'lab.hudExtraNetwork': 'Intersections',
  'lab.hudExtraV8D': 'Intersections',
  'lab.hudStatus': 'State',
  'lab.history': 'Step history',
  'lab.historyEmpty': 'No steps yet. Press STEP or START to begin observing.',
  'lab.classification': 'Classification',
  'lab.saveAtlas': 'Save to atlas',
  'lab.saveAtlasDisabled': 'Saving V8D frame configurations to the network atlas is not part of this build.',
  'lab.classificationNote':
    'A status describes match quality inside this atlas only. It is not proof of a new mathematical operation.',
  'lab.metrics': 'Measurements',
  'lab.selection': 'Selected object',
  'lab.reproducibility': 'Reproducibility',
  'lab.reproducibilityNote':
    'Reset restores the exact initial state. The export contains the seed, parameters, full step history and the classification snapshot so the run can be replayed or audited.',
  'lab.backLive': 'Back to live',
  'lab.previewLabel': 'HISTORY PREVIEW · step {step} of {total}',
  'lab.quiescent': 'QUIESCENT',
  'lab.noMetrics': 'No measurements available.',

  /* ---------------- quick-start guide ---------------- */
  'guide.kicker': 'QUICK START · 3 STEPS',
  'guide.title': 'How the laboratory works',
  'guide.intro':
    'A network of nodes and signed arrows. One STEP moves every pulse at once: each node sends its value along its outgoing arrows, and nodes that receive several values add them up. Nothing is random.',
  'guide.fullDocs': 'Read the full explanation',
  'guide.hide': 'Hide guide',
  'guide.button': 'Guide',
  'guide.progress': '{done} / {total} done',
  'guide.progressComplete': 'All steps done — explore freely',
  'guide.step1.title': 'Run the signal',
  'guide.step1.text': 'Press STEP once. The +1 impulse leaves IN and travels along the arrows.',
  'guide.step1.action': 'Run one step',
  'guide.step2.title': 'Look inside a node',
  'guide.step2.text': 'Select a node to see its incoming and outgoing edges, current ΔL and accumulated L.',
  'guide.step2.action': 'Inspect output',
  'guide.step3.title': 'Try a loop',
  'guide.step3.text': 'Load the negative-feedback oscillator. The pulse starts circling and never dies out.',
  'guide.step3.action': 'Run oscillator',

  /* ---------------- live "what is happening" strip ---------------- */
  'now.kicker': 'WHAT IS HAPPENING NOW',
  'now.output': 'Output ΔL',
  'now.accumulated': 'Accumulated L',
  'now.changed': 'Changed segments',
  'now.intersections': 'Intersections',
  'now.atStart':
    'Step 0: the input node IN holds the impulse +1. Press STEP or START and it will travel along the arrows.',
  'now.atNode': 'Step {step}: signal is at {nodes}.',
  'now.nodePair': '{name} {value}',
  'now.quiet':
    'Step {step}: no signal is travelling — every pulse has left the network. Try RESET or load another example.',
  'now.cycle': 'The state repeats with period {period}.',
  'now.preview':
    'History preview · step {step}: you are looking at the network as it was at this step. Use “Back to live” to return.',
  'now.v8dStart':
    'Step 0: V8D frames are ready. Each STEP re-evaluates every segment from its neighbours and the local field H.',
  'now.v8dStep':
    'Step {step}: changed segments {changed}; intersections {intersections}.',
  'now.v8dCycle': 'The frame configuration repeats with period {period}.',

  /* ---------------- known examples ---------------- */
  'preset.try': 'Try a known example',
  'preset.hint': 'Each example loads a complete structure. Press STEP or START to watch it.',
  'preset.delay': 'Delay line',
  'preset.fanout': 'Fan-out (copy)',
  'preset.sum': 'Coincident sum',
  'preset.cancellation': 'Cancellation',
  'preset.oscillator': 'Oscillator',
  'preset.active': 'Currently loaded',
  'preset.flow.delay': 'IN → n1 → OUT',
  'preset.flow.fanout': 'IN → n1, OUT',
  'preset.flow.sum': 'IN → n1,n2 → OUT',
  'preset.flow.cancellation': 'IN → ±1 → OUT',
  'preset.flow.oscillator': 'IN → n1 → OUT ↺',
  'preset.desc.delay': 'A straight chain IN → n1 → OUT. The +1 impulse reaches OUT on the second step.',
  'preset.desc.fanout': 'IN splits into n1 and OUT. Both branches receive +1 on the same step.',
  'preset.desc.sum': 'IN splits into n1 and n2, which merge into OUT. OUT receives +1 + 1 = +2.',
  'preset.desc.cancellation':
    'IN splits into a +1 branch and a −1 branch that merge into OUT. The contributions cancel, so OUT stays 0.',
  'preset.desc.oscillator':
    'IN feeds n1 → OUT, and OUT feeds back into n1 with a minus sign. The output alternates 0, +1, 0, −1… forever.',
  'toast.presetApplied': 'Loaded: {name}. Press STEP or START to watch it.',
  'toast.presetRun': 'Loaded: {name}. The pulse now circles in a closed loop — press PAUSE to inspect it.',
  'toast.generated': 'New random structure generated from the seed.',

  /* ---------------- status words ---------------- */
  'status.ready': 'READY',
  'status.running': 'RUNNING',
  'status.paused': 'PAUSED',
  'status.preview': 'PREVIEW',
  'status.quiescent': 'QUIESCENT',

  /* ---------------- tooltip ---------------- */
  'tooltip.node': 'node {node}',
  'tooltip.edge': 'edge {u} → {v}',
  'tooltip.nodeDelta': 'ΔL now',
  'tooltip.nodeL': 'accumulated L',
  'tooltip.nodeDegree': 'in / out',
  'tooltip.merge': 'merge point',
  'tooltip.branch': 'branch point',
  'tooltip.cycle': 'in a closed chain',
  'tooltip.edgeSign': 'polarity',
  'tooltip.segment': 'chain {chain} · segment {index}',
  'tooltip.sign': 'sign',
  'tooltip.orientation': 'frame',
  'tooltip.position': 'position',

  /* ---------------- selection / details ---------------- */
  'selection.empty': 'Nothing selected',
  'selection.networkHint': 'Click a node in the network to inspect its incoming and outgoing ΔL changes.',
  'selection.v8dHint': 'Click a chain segment to inspect its sign, local frame and position.',
  'selection.node': 'NODE',
  'selection.segment': 'SEGMENT',
  'detail.role': 'Role',
  'detail.input': 'input',
  'detail.output': 'output',
  'detail.internal': 'internal',
  'detail.currentDelta': 'Current ΔL',
  'detail.accumulated': 'Accumulated L',
  'detail.incoming': 'Incoming edges',
  'detail.outgoing': 'Outgoing edges',
  'detail.cycle': 'Closed chain',
  'detail.merge': 'Merge / intersection',
  'detail.edgeListEmpty': 'none',
  'detail.chain': 'Chain',
  'detail.segment': 'Segment',
  'detail.sign': 'Sign σ',
  'detail.orientation': 'Frame orientation',
  'detail.position': 'Lattice position',
  'detail.next': 'Next position',
  'detail.field': 'Local field magnitude',
  'detail.matrix': 'Local 3×3 frame',
  'detail.yes': 'yes',
  'detail.no': 'no',

  /* ---------------- metrics ---------------- */
  'metric.nodes': 'Nodes',
  'metric.edges': 'Signed edges',
  'metric.chains': 'Chains',
  'metric.branches': 'Branch nodes',
  'metric.merges': 'Merge nodes',
  'metric.paths': 'Input → output paths',
  'metric.cycle': 'Directed cycle',
  'metric.period': 'Output period',
  'metric.sensitivity': 'Polarity sensitivity',
  'metric.score': 'Interest score',
  'metric.accumulated': 'Accumulated output L',
  'metric.intersections': 'Intersection points',
  'metric.pairs': 'Interacting chain pairs',
  'metric.clusters': 'Persistent clusters',
  'metric.largestCluster': 'Largest cluster',
  'metric.frames': 'Local frames',
  'metric.changed': 'Changed actions / step',
  'metric.crossings': 'Edge crossings',
  'metric.cycleStart': 'Attractor enters at step',

  /* ---------------- classification ---------------- */
  'classification.status.KNOWN': 'KNOWN',
  'classification.status.UNCLASSIFIED': 'UNCLASSIFIED',
  'classification.status.CANDIDATE': 'CANDIDATE',
  'classification.known.identity': 'Direct transmission (identity motif)',
  'classification.known.negation': 'Sign inversion (negation motif)',
  'classification.known.delay': 'Two-step delay line',
  'classification.known.copy': 'Fan-out (copy motif)',
  'classification.known.addition': 'Coincident sum (addition motif)',
  'classification.known.cancellation': 'Destructive merge (cancellation)',
  'classification.known.oscillator': 'Negative-feedback oscillator',
  'classification.known.pulse-loop': 'Positive-feedback pulse loop',
  'classification.known.delay-n': 'Delay line of {steps} steps',
  'classification.known.inverted-delay-n': 'Inverting delay of {steps} steps',
  'classification.known.inverted-delay': 'Inverting delay (delayed negation)',
  'classification.known.pulse-loop-n': 'Positive-feedback pulse loop of {steps} steps (period {period})',
  'classification.known.oscillator-n': 'Negative-feedback oscillator of {steps} nodes (period {period})',
  'classification.known.echo-2': 'Two-step echo (period 2)',
  'classification.known.echo-invert-2': 'Sign-inverting two-step echo (period 4)',
  'classification.known.doubling-alt': 'Alternating doubling (×(−2) every two steps)',
  'classification.known.fibonacci-alt': 'Alternating Fibonacci growth',
  'classification.known.alternator': 'Sign alternator (period 2)',
  'classification.known.latch': 'Sustained constant level (memory)',
  'classification.known.fibonacci': 'Fibonacci accumulation',
  'classification.known.doubling': 'Geometric doubling (amplification)',
  'classification.known.period-3': 'Three-phase recurrence oscillator',
  'classification.known.period-6': 'Six-phase recurrence oscillator',
  'classification.candidate.title': 'Unresolved structure with notable behaviour',
  'classification.unclassified.title': 'No catalogued match',
  'classification.v8dTitle': 'V8D relational frames',
  'classification.v8dReason':
    'V8D frames are a separate relational model (v0.10) for observing local frame dynamics. They are measured here, not classified against the network atlas.',
  'classification.reason.known.identity':
    'Exact topology match with the verified direct-edge motif; an impulse leaves the output unchanged (+1).',
  'classification.reason.known.negation':
    'Exact topology match with the verified negative-edge motif; the impulse sign is inverted (−1).',
  'classification.reason.known.delay':
    'Exact topology match with the verified two-edge chain; the impulse arrives after two steps.',
  'classification.reason.known.copy':
    'Exact topology match with the verified fan-out; one step delivers the same impulse to both branches.',
  'classification.reason.known.addition':
    'Exact topology match with the verified merge of two equal positive contributions; the output receives +2.',
  'classification.reason.known.cancellation':
    'Exact topology match with the verified merge of +1 and −1 branches; the contributions annihilate and the output stays 0.',
  'classification.reason.known.oscillator':
    'Exact topology match with the verified negative-feedback loop; the output alternates through a period-4 sequence (0, +1, 0, −1 …).',
  'classification.reason.known.pulse-loop':
    'Exact topology match with the verified positive-feedback loop; the impulse circulates as a period-2 pulse sequence.',
  'classification.reason.known.delay-n':
    'Exact topology match with a verified chain of {steps} edges with an even number of negative edges; the impulse reaches the output after {steps} steps unchanged (+1).',
  'classification.reason.known.inverted-delay-n':
    'Exact topology match with a verified chain of {steps} edges with an odd number of negative edges; the impulse reaches the output after {steps} steps inverted (−1).',
  'classification.reason.known.pulse-loop-n':
    'Exact topology match with a verified positive-feedback ring whose cycle has {steps} nodes; the impulse circulates and the output fires +1 once every {steps} steps.',
  'classification.reason.known.oscillator-n':
    'Exact topology match with a verified negative-feedback ring whose cycle has {steps} nodes; the output alternates +1 and −1 with period {period}.',
  'classification.reason.known.echo-2':
    'Exact topology match with a verified three-node realisation of reference recurrence family #6 (h[t] = h[t−2]); the output repeats −1, 0, −1, 0 …',
  'classification.reason.known.echo-invert-2':
    'Exact topology match with a verified three-node realisation of reference recurrence family #5 (h[t] = −h[t−2]); the output repeats −1, 0, +1, 0 …',
  'classification.reason.known.doubling-alt':
    'Exact topology match with the representative of reference recurrence family #8 (h[t] = −2·h[t−2]); the output is 0, +1, 0, −2, 0, +4, 0, −8 …',
  'classification.reason.known.fibonacci-alt':
    'Exact topology match with the representative of reference recurrence family #12 (h[t] = −h[t−1] + h[t−2]); the output is −1, +1, −2, +3, −5, +8 …',
  'classification.reason.known.inverted-delay':
    'Exact topology match with a verified two-edge chain containing one negative edge; the output receives −1 after two steps (0, −1, 0 …).',
  'classification.reason.known.alternator':
    'Exact topology match with the representative of reference recurrence family #3 (h[t] = −h[t−1]); the output alternates +1, −1, +1, −1 … with period 2.',
  'classification.reason.known.latch':
    'Exact topology match with the representative of reference recurrence family #4 (h[t] = h[t−1]); the output holds −1 every step, so the accumulated L falls linearly.',
  'classification.reason.known.fibonacci':
    'Exact topology match with the representative of reference recurrence family #11 (h[t] = h[t−1] + h[t−2]); the output grows 1, 1, 2, 3, 5, 8, 13 …',
  'classification.reason.known.doubling':
    'Exact topology match with the representative of reference recurrence family #7 (h[t] = 2·h[t−2]); the output magnitude doubles every two steps (−1, 0, −2, 0, −4, 0 …).',
  'classification.reason.known.period-3':
    'Exact topology match with the representative of reference recurrence family #10 (h[t] = −h[t−1] − h[t−2]); the output repeats 1, −1, 0 … with period 3.',
  'classification.reason.known.period-6':
    'Exact topology match with the representative of reference recurrence family #9 (h[t] = h[t−1] − h[t−2]); the output repeats 1, 1, 0, −1, −1, 0 … with period 6.',
  'classification.reason.candidate':
    'No catalogued operation matched, but the topology reaches the heuristic interest threshold. This is a prompt for further analysis, not a discovery.',
  'classification.reason.unclassified':
    'Neither a verified motif nor the heuristic candidate threshold was reached. Absence from the database does not prove that something new exists.',
  'classification.saved': 'Saved to the atlas as {id}.',
  'classification.duplicate': 'This structure is already stored in the atlas.',
  'classification.saveFailed': 'The atlas could not be stored (local storage unavailable).',
  'classification.engineTitle': 'BEHAVIOUR',
  'classification.noClassification': 'Run a mechanism to classify a structure.',

  'metric.label.cycle': 'cycle',
  'metric.label.branch': 'branching',
  'metric.label.merge': 'merging',
  'metric.label.polarity-change': 'polarity change',
  'metric.label.amplification': 'amplification',
  'metric.label.return-to-zero': 'return to zero',
  'metric.label.rich-trace': 'rich trace',
  'metric.label.single-path': 'single path',
  'metric.label.acyclic': 'acyclic',
  'metric.label.sign-flip': 'sign flip',
  'metric.label.chain': 'chain',
  'metric.label.addition': 'addition',
  'metric.label.cancellation': 'cancellation',
  'metric.label.oscillation': 'oscillation',
  'metric.label.delay': 'delay',
  'metric.label.alternation': 'alternation',
  'metric.label.memory': 'memory',
  'metric.label.recurrence': 'recurrence',
  'metric.label.fibonacci': 'Fibonacci',
  'metric.label.growth': 'growth',
  'metric.label.echo': 'echo',
  'metric.label.candidate': 'candidate',
  'metric.label.period-1': 'period 1',
  'metric.label.period-2': 'period 2',
  'metric.label.period-3': 'period 3',
  'metric.label.period-4': 'period 4',
  'metric.label.period-5': 'period 5',
  'metric.label.period-6': 'period 6',
  'metric.label.period-7': 'period 7',
  'metric.label.period-8': 'period 8',
  'metric.label.period-9': 'period 9',
  'metric.label.period-10': 'period 10',
  'metric.label.period-11': 'period 11',
  'metric.label.period-12': 'period 12',
  'metric.label.period-13': 'period 13',
  'metric.label.period-14': 'period 14',
  'metric.label.period-15': 'period 15',
  'metric.label.period-16': 'period 16',
  'metric.label.period-17': 'period 17',
  'metric.label.period-18': 'period 18',
  'metric.label.period-19': 'period 19',
  'metric.label.period-20': 'period 20',
  'metric.label.period-21': 'period 21',
  'metric.label.period-22': 'period 22',

  /* ---------------- timeline ---------------- */
  'timeline.step': 'Step {step}',
  'timeline.delta': 'ΔL {value}',
  'timeline.active': '{count} active edges',

  /* ---------------- errors / feedback ---------------- */
  'structure.error.empty': 'Enter at least one edge.',
  'structure.error.token': 'Cannot parse “{token}”. Use a form such as 0>1:+ or 1>2:-.',
  'structure.error.unreachable': 'The output is not reachable from node 0.',
  'structure.error.nodeRange': 'The structure needs between 2 and 12 nodes.',
  'structure.error.tooManyNodes': 'Node indices are limited to 63.',
  'structure.ok': 'Structure loaded · {n} nodes, {m} edges',
  'structure.applied': 'Initial structure applied. The experiment was reset.',

  /* ---------------- toasts ---------------- */
  'toast.linkCopied': 'Experiment link copied to the clipboard.',
  'toast.linkFailed': 'Could not copy the link. The address bar still contains the reproducible URL.',
  'toast.exported': 'Results exported as JSON.',
  'toast.exportFailed': 'Export failed in this browser.',
  'toast.loaded': 'Structure loaded into the laboratory.',
  'toast.removed': 'Saved structure removed from the atlas.',
  'toast.scanDone': 'Auto-scan finished: {scanned} graphs analysed, {kept} candidates kept.',
  'toast.scanFailed': 'The analysis worker could not complete the scan.',
  'toast.structureApplied': 'Initial structure applied.',
  'toast.paramsApplied': 'Parameters applied. Experiment reset.',
  'toast.randomized': 'New initial conditions generated.',
  'toast.reset': 'Experiment reset to its initial state.',
  'toast.stepPreview': 'History preview active — use Back to live to continue.',
  'toast.previewStopped': 'Returned to the live run.',
  'toast.unknownCommand': 'Unknown command.',

  /* ---------------- atlas ---------------- */
  'atlas.index': '03 / ATLAS',
  'atlas.title': 'Atlas of mathematical structures',
  'atlas.lede':
    'A catalogue of motifs observed in elementary ΔL systems. Each entry records its topology, its input/output behaviour and the status of its classification. Use Load to open any entry directly in the laboratory.',
  'atlas.disclaimerTitle': 'Absence from the atlas is not a discovery.',
  'atlas.disclaimer':
    'Statuses are statements about this catalogue, not mathematical proof. KNOWN means an exact verified match with a catalogued motif. CANDIDATE means the behaviour merits further analysis. UNCLASSIFIED means only that no catalogued match was found. Compare behaviour as well as shape before drawing any conclusion.',
  'atlas.filterAll': 'All',
  'atlas.filterKnown': 'Known',
  'atlas.filterCandidate': 'Candidate',
  'atlas.filterUnclassified': 'Unclassified',
  'atlas.searchPlaceholder': 'Search id, name, edge or tag…',
  'atlas.autoscan': 'AUTO-SCAN',
  'atlas.scanning': 'Auto-scan running in a Web Worker… {done}%',
  'atlas.scanResult': 'Auto-scan result — {count} promising graphs kept. Load one into the lab or save it to the atlas.',
  'atlas.empty': 'No structures match the current filter.',
  'atlas.comparison': 'Comparison',
  'atlas.compare': 'Compare',
  'atlas.compareAdded': 'Added to comparison',
  'atlas.compareLimit': 'The comparison tray holds two structures. Remove one first.',
  'atlas.compareHint': 'Pick two entries with Compare to compare topology and functional behaviour side by side.',
  'atlas.remove': 'Remove',
  'atlas.details': 'Details',
  'atlas.close': 'Close',
  'atlas.delete': 'Remove saved entry',
  'atlas.deleteTitle': 'Remove this saved structure from the atlas',
  'atlas.loadLab': 'Load in laboratory',
  'atlas.loadShort': 'Load',
  'atlas.representation': 'ΔL representation',
  'atlas.topology': 'Topology',
  'atlas.behavior': 'Input → output behaviour',
  'atlas.operation': 'Known operation',
  'atlas.seed': 'Seed',
  'atlas.source': 'Source',
  'atlas.sourceCatalog': 'Built-in catalogue',
  'atlas.sourceSaved': 'Saved from the laboratory',
  'atlas.sourceScan': 'Auto-scan result',
  'atlas.id': 'Identifier',
  'atlas.requiredImpulse': 'Input impulse',
  'atlas.status': 'Status',
  'atlas.behaviorSequence': 'Output ΔL sequence (first 24 steps)',
  'atlas.behaviorSequenceShort': 'Output ΔL sequence (first 12 steps)',
  'atlas.accumulatedSequence': 'Accumulated output L',
  'atlas.verdict': 'Verdict',
  'atlas.verdict.equivalent': 'Topology and short-horizon behaviour match',
  'atlas.verdict.similar': 'Behaviour is similar, topology differs',
  'atlas.verdict.period-only': 'Same period class, different waveform',
  'atlas.verdict.different': 'Topology and behaviour both differ',
  'atlas.behavioralSimilarity': 'Behavioural similarity',
  'atlas.structuralOverlap': 'Edge overlap',
  'atlas.samePeriod': 'Same output period',
  'atlas.sameStatus': 'Same status',
  'atlas.verdictLabel': 'verdict',
  'atlas.yes': 'yes',
  'atlas.no': 'no',
  'atlas.compareInstructions': 'Comparing A and B over the first 12 output steps.',
  'atlas.copyId': 'Identifier',
  'atlas.tags': 'Labels',
  'atlas.count': '{shown} of {total} structures',
  'atlas.deleteConfirm': 'Remove saved entry?',
  'atlas.detailsTitle': 'Structure details',
  'atlas.savedEntry': 'Saved structure',
  'atlas.scanEntry': 'Scan candidate',
  'atlas.noOperation': 'None identified',

  /* ---------------- documentation ---------------- */
  'docs.index': '04 / DOCUMENTATION',
  'docs.title': 'How structure emerges from change',
  'docs.lede':
    'A plain-language guide to the ΔL hypothesis and to the exact local rules used by this interface. No advanced mathematics is assumed.',
  'docs.contents': 'CONTENTS',
  'docs.principle.title': 'The ΔL principle',
  'docs.principle.body': `
    <p>Take two consecutive states of anything: a value before, <em>L(t)</em>, and a value after, <em>L(t+1)</em>. The difference between them is one elementary change:</p>
    <div class="formula">ΔL = L(t+1) − L(t)</div>
    <p><strong>+ΔL</strong> is a local increment, <strong>−ΔL</strong> is a local decrement, and 0 is no change. The research hypothesis asks a deliberately modest question: could ordered sequences of such elementary changes represent operations, equations and computational processes that are usually treated as primitives?</p>
    <p>The hypothesis does not claim that ΔL is a new particle or a new law of physics. The software here tests only a computational representation.</p>`,
  'docs.increment.title': 'Elementary increment and decrement',
  'docs.increment.body': `
    <p>The smallest event is a single step of one unit with a sign: +1 or −1. In the network model, a sign travels along an edge and either adds to or subtracts from the value arriving at the next node.</p>
    <p>Position, context and history matter. A +1 arriving from one side while a −1 arrives from another can cancel; two +1 arrivals add. In the extended V8D model each change also carries its own spatial frame with six polarities, X±, Y±, Z±, while T± expresses orientation in time rather than extra space.</p>
    <div class="formula">+1 in X+ followed by +1 in X+ → straight continuation<br />+1 in X+ followed by +1 in Y+ → a bend</div>
    <p>The same numerical value can therefore produce different geometry depending on its local relations.</p>`,
  'docs.chains.title': 'Composing chains',
  'docs.chains.body': `
    <p>A chain is an ordered list of elementary changes: <span class="mono">ΔL₁ → ΔL₂ → ΔL₃ → …</span>. Order is information. The same set of increments arranged differently is a different chain.</p>
    <p>The reference experiments found that the order of intersections alone could change the long-term behaviour of a system, while the local primitive stayed exactly the same. This is why the laboratory records the full step history rather than only the final state.</p>
    <p>A chain can be written compactly, for example <span class="mono">+ΔL, −ΔL, +ΔL</span>. Its behaviour is measured at the output — the last node — as a sequence of output changes.</p>`,
  'docs.structures.title': 'How structures emerge',
  'docs.structures.body': `
    <p>Join several chains into a network of nodes and signed edges. The network used in the <strong>ΔL Network</strong> mode is the exact local rule from the reference <em>ΔL Emergence Lab v0.1</em>:</p>
    <div class="formula">d<sub>t+1</sub>(v) = Σ<sub>u</sub> σ(u,v) · d<sub>t</sub>(u)<br />L<sub>t+1</sub> = L<sub>t</sub> + d<sub>t+1</sub></div>
    <p>An impulse of +1 is placed on node 0. On every step each edge multiplies its source's current change by its sign and delivers the result to its target. Contributions arriving at the same node in the same step are summed. The accumulated state <em>L</em> is the running total of all changes.</p>
    <p>No rule mentions an oscillator, a copy or a sum. Those motifs become visible only when the topology and the update rule work together. A run is deterministic: the seed chooses the initial topology, and after that nothing is random.</p>`,
  'docs.branching.title': 'Branching, merges and intersections',
  'docs.branching.body': `
    <p>Branching sends one change into several paths. Merging collects several changes into one node. When positive and negative contributions meet, they interfere: equal signs reinforce, opposite signs cancel. The laboratory marks merge nodes, edge crossings and closed chains directly on the canvas.</p>
    <p>In the reference experiments, adding intersections changed behaviour in every tested configuration; feedback loops produced stable periods and synchronisation. The system is linear at this level, so a merge behaves as a sum — but the shape of the network decides what is summed and when.</p>
    <p>This is the first place where a higher-level “operation” may become a name for a stable topology rather than for a single instruction.</p>`,
  'docs.recursion.title': 'Recursive composition and local frames',
  'docs.recursion.body': `
    <p>The <strong>V8D Frames</strong> mode implements the reference relational model v0.10. Six chains of segments live on a discrete lattice. Each segment carries a sign σ and one of 24 possible orientations of a local spatial frame. A step is the sign multiplied by the frame's local X axis.</p>
    <p>Every segment chooses one of 14 local actions: one of seven frame transforms (identity or ±90° around X, Y, Z), optionally combined with flipping the sign. The choice maximises agreement with a field built only from neighbours and encounters:</p>
    <div class="formula">H = d<sub>−</sub> + d<sub>+</sub> + w<sub>I</sub> · Σ d<sub>foreign</sub> + χ · (d<sub>−</sub> × d<sub>+</sub>)</div>
    <p>Ties are resolved deterministically: keep the current action, then the lower action index. All segments update simultaneously. Because the state space is finite, every run eventually repeats; the laboratory reports the entering step and the period.</p>
    <p>Recursion here means repeated local re-evaluation over a structure that is itself being changed. The broader reference programme later lets the topology grow, branch and close (v0.11) and explores environments and path dependence (v0.12); those versions are not part of this build and are documented in the source repository.</p>`,
  'docs.recognition.title': 'How mathematical operations are recognised',
  'docs.recognition.body': `
    <p>A structure is never judged by its picture alone. The engine records two things: a <strong>topology</strong> (nodes, signed edges, branches, merges, cycles) and a <strong>behavioural signature</strong> (the sequence of output ΔL values over 24 steps, plus the accumulated state and its period).</p>
    <ul>
      <li><strong>KNOWN</strong> — an exact topology match with a catalogued motif whose expected output has been verified against the local rule.</li>
      <li><strong>CANDIDATE</strong> — no operation name matched, but cycles, branches or periodic output cross a transparent heuristic threshold. This asks for further mathematical analysis.</li>
      <li><strong>UNCLASSIFIED</strong> — no catalogued match. It is not evidence of discovery; the catalogue is small and incomplete.</li>
    </ul>
    <p>The atlas lets you compare two structures both structurally (shared signed edges) and behaviourally (agreement of their output sequences). Two different topologies can produce the same short output, and the same topology can look different depending on where the output is read.</p>`,
  'docs.questions.title': 'Open research questions',
  'docs.questions.body': `
    <p>The laboratory is open-ended on purpose. Questions worth testing include:</p>
    <ul>
      <li>Which behaviours are preserved under different topologies that share the same output signature, and for how long do the signatures agree?</li>
      <li>Which roles do branch points and merge points play in producing sustained oscillations rather than a single pulse?</li>
      <li>In V8D mode, what is the smallest change in wI or χ that moves a system between a fixed point and a periodic attractor?</li>
      <li>Can a closed chain be shortened or replaced by a smaller motif with the same input/output behaviour?</li>
      <li>How much of a system's history remains readable from its final topology?</li>
    </ul>
    <p>Propose an experiment in the public discussion, describe the seed and parameters, and compare the result against the atlas.</p>`,
  'docs.provenance.title': 'Sources, versions and limits',
  'docs.provenance.body':
    'Both modes are deterministic JavaScript ports of supplied Python references: delta_l_emergence_lab.py (network propagation) and delta_l_v8d_relational_lab_v10.py (relational V8D frames). v0.11/v0.12 are described for context only. This is a computational demonstration of a representation, not empirical evidence for the broader physical hypothesis. Classification is catalogue-relative.',
  'docs.provenance.versions': 'ENGINE delta-l.network.v0.1 · delta-l.v8d.relational.v0.10',

  /* ---------------- discussion ---------------- */
  'discussion.index': '05 / PUBLIC DISCUSSION',
  'discussion.title': 'Public discussion',
  'discussion.lede':
    'Ask questions, test hypotheses, report a replication and propose experiments. The thread is public and linked to the project through GitHub Discussions.',
  'discussion.howTitle': 'HOW IT WORKS',
  'discussion.howHeading': 'A public notebook for the lab',
  'discussion.howText':
    'The discussion is embedded with giscus, which stores every comment as a GitHub Discussion in the project repository. Nothing is hosted on a private server and no paid service is required.',
  'discussion.point1': 'Discuss individual structures — include the atlas identifier or the exact edge list.',
  'discussion.point2': 'Share hypotheses together with the seed and parameters that produced them.',
  'discussion.point3': 'Propose replications, compare behaviour signatures, point out classification errors.',
  'discussion.loginNote': 'Reading and posting comments requires a GitHub account. Sign in through GitHub when the giscus panel prompts you; the panel is read-only for visitors who are not signed in.',
  'discussion.openGithub': 'Open GitHub Discussions',
  'discussion.setupTitle': 'GISCUS INTEGRATION',
  'discussion.setupHeading': 'Discussion is ready to be connected',
  'discussion.setupText':
    'This build ships with a giscus placeholder because the repository IDs are deployment-specific. To activate the public comments:',
  'discussion.setupStep1': 'Enable GitHub Discussions in the repository settings.',
  'discussion.setupStep2': 'Install the giscus app and pick a discussion category at giscus.app.',
  'discussion.setupStep3': 'Paste the repository, repository ID, category and category ID into GISCUS_CONFIG at the top of app.js and publish to GitHub Pages.',
  'discussion.openGiscus': 'Configure giscus at giscus.app ↗',
  'discussion.setupNote': 'The embedded panel informs visitors that publishing a comment requires signing in with GitHub.',

  /* ---------------- footer ---------------- */
  'footer.tagline': 'A static, serverless laboratory for observing structures that emerge from elementary change.',
  'footer.version': 'ΔL LAB · v0.1.0',
  'footer.static': 'STATIC · GITHUB PAGES',
  'footer.backTop': 'Back to top ↑',
  'footer.disclaimer':
    'Research prototype. Experiments are computational representations of the ΔL idea; they do not establish new physics, and an UNCLASSIFIED label is never proof of a new operation.'
};

export default en;
