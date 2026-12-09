import * as SecureStore from 'expo-secure-store';
import {useCallback, useEffect, useState} from 'react';
import {Platform} from 'react-native';
import {clearStorageItemAsync, setStorageItemAsync} from '../services/store';

type StorageState<T> = [T | null, (value: T | null) => void, boolean, () => void];

export function useStorageState<T>(key: string): StorageState<T> {
	const [state, setState] = useState<T | null>(null);
	const [loadingStorage, setLoadingStorage] = useState<boolean>(true);

	const loadStorage = useCallback(async () => {
		try {
			let value: string | null = null;

			if (Platform.OS === 'web') {
				value = localStorage.getItem(key);
			} else {
				value = await SecureStore.getItemAsync(key);
			}
			// console.log(`Onload ${key}: ${value}`);
			setState(value ? JSON.parse(value) : null);
		} catch (e) {
			console.error(e);
		} finally {
			setLoadingStorage(false);
		}
	}, [key]);

	const clearStorage = useCallback(async () => {
		clearStorageItemAsync(key);
		setState(null);
	}, [key]);

	useEffect(() => {
		loadStorage();
		// clearStorage();
	}, [key]);

	// Set
	const setValue = useCallback(
		(value: T | null) => {
			if (value === null) {
				return clearStorage();
			}
			setState(value);
			setStorageItemAsync(key, value);
		},
		[key]
	);

	return [state, setValue, loadingStorage, clearStorage];
}
