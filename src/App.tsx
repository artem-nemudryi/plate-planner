import { useEffect } from 'react';
import { useStore } from './store';
import { createSeedData } from './seed';
import { Layout } from './components/Layout';

function App() {
  const seeded = useStore((s) => s.seeded);
  const addReactionSetup = useStore((s) => s.addReactionSetup);
  const markSeeded = useStore((s) => s.markSeeded);

  useEffect(() => {
    if (seeded) return;
    const { setups } = createSeedData();
    for (const s of setups) {
      addReactionSetup({
        name: s.name,
        reactionVolume: s.reactionVolume,
        components: s.components,
        templateAddedSeparately: s.templateAddedSeparately,
        isFavorite: s.isFavorite,
      });
    }
    markSeeded();
  }, [seeded, addReactionSetup, markSeeded]);

  return <Layout />;
}

export default App;
