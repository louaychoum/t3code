import { useAtomValue } from "@effect/atom-react";
import { Atom } from "effect/reactivity";

import { appAtomRegistry } from "../../rpc/atomRegistry";

/** Active thread views that currently offer manual context compaction, keyed by scoped thread key. */
const threadCompactActionsAtom = Atom.make<Readonly<Record<string, () => void>>>({}).pipe(
  Atom.keepAlive,
);

export function registerThreadCompactAction(threadKey: string, compact: () => void): () => void {
  const current = appAtomRegistry.get(threadCompactActionsAtom);
  appAtomRegistry.set(threadCompactActionsAtom, {
    ...current,
    [threadKey]: compact,
  });
  return () => {
    const latest = appAtomRegistry.get(threadCompactActionsAtom);
    if (latest[threadKey] !== compact) return;
    const { [threadKey]: _removed, ...rest } = latest;
    appAtomRegistry.set(threadCompactActionsAtom, rest);
  };
}

export function useThreadCompactAction(threadKey: string | null): (() => void) | null {
  const actions = useAtomValue(threadCompactActionsAtom);
  return threadKey === null ? null : (actions[threadKey] ?? null);
}
