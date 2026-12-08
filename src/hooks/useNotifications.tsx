import {useEffect} from 'react';
import * as Notifications from 'expo-notifications';
import { AppAlert } from '../services/appAlert';

export function useNotifications() {
	useEffect(() => {
		// Notification received while app is foregrounded.
		const receivedListener = Notifications.addNotificationReceivedListener((notification:Notifications.Notification) => {
			AppAlert.alert('Notification received', "notification")
			console.log('Notification received:', notification);
		});
		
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
		};
	}, []);
}
