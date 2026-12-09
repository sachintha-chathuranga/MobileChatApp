import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import {Platform} from 'react-native';
import {getActiveChat} from './store';

// Handle notifications received while the app is open.
Notifications.setNotificationHandler({
	handleNotification: async (notification) => {
		const data = notification.request.content.data;
		const senderId = String(data?.senderId ?? '');
		const currentChatId = getActiveChat();

		// Don't show notification if the user
		// is already viewing the sender's chat.
		const isSameChat = currentChatId !== null && currentChatId === senderId;
		return {
			shouldShowBanner: !isSameChat,
			shouldShowList: !isSameChat,
			shouldPlaySound: !isSameChat,
			shouldSetBadge: !isSameChat,
		};
	},
});

export async function registerForPushNotifications() {
	const isExpoGo = Constants.executionEnvironment === 'storeClient';
	try {
		if (!Device.isDevice) {
			throw new Error('Push notifications require a physical device');
		}
		if (Platform.OS === 'android' && isExpoGo) {
			console.log('FCM is unavailable in Android Expo Go');
			return null;
		}
		const {status: existingStatus} = await Notifications.getPermissionsAsync();

		let finalStatus = existingStatus;

		if (existingStatus !== 'granted') {
			const {status} = await Notifications.requestPermissionsAsync();

			finalStatus = status;
		}

		if (finalStatus !== 'granted') {
			throw new Error('Notification permission not granted');
		}

		if (Platform.OS === 'android') {
			await Notifications.setNotificationChannelAsync('default', {
				name: 'default',
				importance: Notifications.AndroidImportance.MAX,
				vibrationPattern: [0, 250, 250, 250],
				sound: 'default',
				lightColor: '#FF231F7C',
			});
		}

		// Get native FCM token on Android.
		const token = await Notifications.getDevicePushTokenAsync();

		return token.data;
	} catch (error) {
		console.log(error);
		return null;
	}
}
