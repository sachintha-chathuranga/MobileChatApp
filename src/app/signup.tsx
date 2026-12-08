import {images} from '@/assets/images';
import Loading from '@/src/components/Loading';
import NameInput from '@/src/components/NameInput';
import SubmitButton from '@/src/components/SubmitButton';
import ImagePickDrawer from '@/src/components/drawer/ImagePickDrawer';
import {useAuth} from '@/src/context/authContext';
import {registerFCMToken, signUp} from '@/src/services/apiCalls';
import handleError from '@/src/services/errorHandler';
import BottomSheet from '@gorhom/bottom-sheet';
import {useLocalSearchParams} from 'expo-router';
import {useEffect, useRef, useState} from 'react';
import {Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, Text, View} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaView} from 'react-native-safe-area-context';
import useAxiosPrivate from '../hooks/useAxiosPrivate';
import {registerForPushNotifications} from '../services/notificationService';

const SignUpScreen = () => {
	const [sending, setSending] = useState(false);
	const [input, setInput] = useState('');
	const bottomSheetRef = useRef<BottomSheet>(null);
	const {img_uri} = useLocalSearchParams<{user_id?: string; img_uri?: string}>();
	const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
	const [isValid, setIsValid] = useState(false);
	const {user, signIn} = useAuth();
	const axiosPrivate = useAxiosPrivate();

	const handleSubmit = () => {
		if (!user?.user_id) return;
		setSending(true);
		signUp(user.user_id, input.trim(), img_uri)
			.then(async (res) => {
				const fcmToken = await registerForPushNotifications();
				if (fcmToken) {
					await registerFCMToken(axiosPrivate, fcmToken);
				}
				signIn(res.data.user, res.data.accessToken, res.data.refreshToken);
			})
			.catch((error) => handleError(error))
			.finally(() => setSending(false));
	};

	const handlePresentModalPress = () => {
		if (isKeyboardVisible) return Keyboard.dismiss();
		bottomSheetRef.current?.expand();
	};

	useEffect(() => {
		const showSubscription = Keyboard.addListener('keyboardDidShow', () => setIsKeyboardVisible(true));
		const hideSubscription = Keyboard.addListener('keyboardDidHide', () => setIsKeyboardVisible(false));
		return () => {
			showSubscription.remove();
			hideSubscription.remove();
		};
	}, []);

	return (
		<GestureHandlerRootView style={{flex: 1}}>
			<SafeAreaView className="flex-1 bg-light-bgcolor-100 dark:bg-dark-bgcolor-100">
				<KeyboardAvoidingView
					style={isKeyboardVisible || Platform.OS === 'ios' ? {flex: 1} : {flexGrow: 1, paddingBottom: 20}}
					behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
					keyboardVerticalOffset={Platform.OS === 'ios' ? 85 : 10}
				>
					{sending && <Loading text="Sending" />}
					<View className={`px-6 flex-1 justify-between mt-10`}>
						<View className="items-center">
							<Text className="text-2xl mb-5 text-light-txtcolor-title dark:text-dark-txtcolor-title">
								Profile infomation
							</Text>
							<Text className="text-center text-light-txtcolor-200 dark:text-dark-txtcolor-200">
								Please provide your name and an optional profile photo
							</Text>
							<Pressable className="py-4" onPress={handlePresentModalPress}>
								<Image
									source={img_uri ? {uri: img_uri} : images.noperson}
									style={{width: 120, height: 120, borderRadius: 100}}
								/>
							</Pressable>
							<NameInput
								onIputChange={setInput}
								input={input}
								placeholder="Enter your name"
								setValidate={setIsValid}
							/>
						</View>

						<SubmitButton text="Next" disable={!isValid} onSubmit={handleSubmit} />
					</View>
					<ImagePickDrawer
						imageExist={Boolean(img_uri)}
						redirectPath={'/crop_image'}
						dissmissPath={'/signup'}
						snapPoints={['28%']}
						bottomSheetRef={bottomSheetRef}
					/>
				</KeyboardAvoidingView>
			</SafeAreaView>
		</GestureHandlerRootView>
	);
};

export default SignUpScreen;
