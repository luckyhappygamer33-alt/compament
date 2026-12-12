import { useEffect, useSyncExternalStore } from 'react'

import { type ResolvedPropertyStates } from '../SelectionProperties/SelectionPropertyStatesResolver'
import {
    clearDrafts,
    getSnapshot,
    subscribe} from './SelectionDraftStore'

export function useSelectionDraftSync(
    selectedElementIds: string[],
    propertyStates: ResolvedPropertyStates
) {
    useSyncExternalStore(subscribe, getSnapshot)

    const selectionKey = selectedElementIds.join('|')
    const propertyStatesKey = JSON.stringify(propertyStates)

    useEffect(() => {
        clearDrafts()
    }, [selectionKey, propertyStatesKey])
}