import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import {useEffect} from 'react';
import {Platform} from 'react-native';
import {registerFCMToken} from '../services/apiCalls';
import {AppAlert} from '../services/appAlert';
import useAxiosPrivate from './useAxiosPrivate';

export function useNotifications() {
	const axiosPrivate = useAxiosPrivate();
	const isExpoGo = Constants.executionEnvironment === 'storeClient';
	useEffect(() => {
		// Remote push notifications aren't supported in Android Expo Go.
		if (Platform.OS === 'android' && isExpoGo) {
			console.log('FCM is unavailable in Android Expo Go');
			return;
		}
		let subscription: Notifications.EventSubscription | undefined;
		try {
			subscription = Notifications.addPushTokenListener((token) => {
				console.log('New push token:', token.data);
				registerFCMToken(axiosPrivate, token.data);
			});
		} catch (error) {
			console.warn('Unable to register push token listener:', error);
		}
		// Notification received while app is foregrounded.
		const receivedListener = Notifications.addNotificationReceivedListener(
			(notification: Notifications.Notification) => {
				AppAlert.alert('Notification received', 'notification');
				console.log('Notification received:', notification);
			}
		);

		// User taps a notification.
		const responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
			const data = response.notification.request.content.data;
			console.log('Notification tapped:', data);

			// Example:
			// Navigate to the relevant chat screen.
		});

		return () => {
			receivedListener.remove();
			responseListener.remove();
			subscription?.remove();
		};
	}, [axiosPrivate]);
}
