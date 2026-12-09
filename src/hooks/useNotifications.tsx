import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import {router} from 'expo-router';
import {useEffect} from 'react';
import {Platform} from 'react-native';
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
				// registerFCMToken(axiosPrivate, token.data);
			});
		} catch (error) {
			console.warn('Unable to register push token listener:', error);
		}
		// Notification received while app is foregrounded.
		const receivedListener = Notifications.addNotificationReceivedListener(
			(notification: Notifications.Notification) => {
				console.log('Notification received:', notification);
			}
		);
		const handleNotificationResponse = (response: Notifications.NotificationResponse) => {
			const data = response.notification.request.content.data;

			if (data?.type === 'CHAT_MESSAGE') {
				router.push({
					pathname: '/chat/[id]',
					params: {
						id: data.senderId as string,
						name: data.fullName as string,
						status: data.status as string,
						avatar: data.avatar as string,
					},
				});
			}
		};
		// User taps a notification.
		const responseListener = Notifications.addNotificationResponseReceivedListener(handleNotificationResponse);
		// Handle notification taps that launched the app.
		const response = Notifications.getLastNotificationResponse();
		if (response) {
			handleNotificationResponse(response);
		}

		return () => {
			receivedListener.remove();
			responseListener.remove();
			subscription?.remove();
		};
	}, [axiosPrivate]);
}
