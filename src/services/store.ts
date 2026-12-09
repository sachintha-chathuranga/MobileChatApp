import * as SecureStore from 'expo-secure-store';
import {Platform} from 'react-native';

let imageUri: string | null = null;
export const setImageUri = (uri: string) => {
	imageUri = uri;
};
export const getImageUri = () => imageUri;
export const clearImageUri = () => {
	imageUri = null;
};
// for find active chat screen for handle notification
let activeChatId: string | null = null;
export const setActiveChat = (chatId: string | null) => {
	activeChatId = chatId;
};
export const getActiveChat = () => activeChatId;

export async function setStorageItemAsync(key: string, value: any | null) {
	const stringValue = value ? JSON.stringify(value) : null;
	try {
		if (Platform.OS === 'web') {
			if (stringValue === null) {
				localStorage.removeItem(key);
			} else {
				localStorage.setItem(key, stringValue);
			}
		} else {
			if (stringValue == null) {
				await SecureStore.deleteItemAsync(key);
			} else {
				await SecureStore.setItemAsync(key, stringValue);
			}
		}
	} catch (e) {
		console.error(e);
	}
}
export async function clearStorageItemAsync(key: string) {
	try {
		if (Platform.OS === 'web') {
			localStorage.removeItem(key);
		} else {
			await SecureStore.deleteItemAsync(key);
		}
	} catch (e) {
		console.error(e);
	}
}
