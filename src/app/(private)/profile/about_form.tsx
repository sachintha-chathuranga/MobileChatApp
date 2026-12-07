import Loading from '@/src/components/Loading';
import SubmitButton from '@/src/components/SubmitButton';
import EmojiKeyboard from '@/src/components/profile/EmojiKeyboard';
import SelectionList from '@/src/components/profile/SelectionList';
import {Colors} from '@/src/constants/theme';
import {AboutItem} from '@/src/constants/types';
import {useAuth} from '@/src/context/authContext';
import {useTheme} from '@/src/context/themeContext';
import useAxiosPrivate from '@/src/hooks/useAxiosPrivate';
import {userUpdateCall} from '@/src/services/apiCalls';
import handleError from '@/src/services/errorHandler';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import BottomSheet from '@gorhom/bottom-sheet';
import {useRouter} from 'expo-router';
import {useCallback, useEffect, useRef, useState} from 'react';
import {Keyboard, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaView} from 'react-native-safe-area-context';

const options = [
	{id: 1, emoji: '🟢', label: 'Free to chat'},
	{id: 2, emoji: '⏰', label: 'Slow to respond'},
	{id: 3, emoji: '😂', label: 'Hanging with friends'},
	{id: 4, emoji: '🛩️', label: 'Traveling'},
	{id: 5, emoji: '🔥', label: 'Excited'},
];

const AboutForm = () => {
	const router = useRouter();
	const [input, setInput] = useState('');
	const [emoji, setEmoji] = useState('');
	const inputRef = useRef(null);
	const {theme} = useTheme();
	const {user, setUser} = useAuth();
	const axiosPrivate = useAxiosPrivate();
	const [updating, setUpdating] = useState(false);
	const bottomSheetRef = useRef<BottomSheet>(null);
	const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

	useEffect(() => {
		const [emoji, ...parts] = (user?.about ?? '').split('|');
		setInput(parts[0]);
		setEmoji(emoji);
	}, [user?.about]);

	const setAbout = useCallback((item: AboutItem) => {
		setEmoji(item.emoji);
		setInput(item.label);
	}, []);

	const expandEmojiKeyboard = () => {
		Keyboard.dismiss();
		bottomSheetRef.current?.expand();
	};
	// useCallback not use for this function
	// because not any passing functions to child components or not using functions inside other hooks.
	const handleSubmit = () => {
		if (!user) return;
		setUpdating(true);
		let about = null;
		if (emoji && input) {
			about = `${emoji}|${input}`;
		}
		console.log(about);
		userUpdateCall(axiosPrivate, {about})
			.then((res) => {
				setUser({...user, about});
				router.back();
			})
			.catch((error) => handleError(error))
			.finally(() => setUpdating(false));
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
			<SafeAreaView edges={['bottom']} className="flex-1 bg-light-bgcolor-100 dark:bg-dark-bgcolor-100">
				<KeyboardAvoidingView
					style={{flex: 1}}
					behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
					keyboardVerticalOffset={Platform.OS === 'ios' ? 85 : 60}
				>
					{updating && <Loading text="Updating..." />}
					<View className={`px-8 flex-1 justify-between ${isKeyboardVisible ? 'pb-10' : 'pb-3'}`}>
						<View className="flex-1">
							<View className="flex-row items-start gap-4 py-5">
								<Pressable
									className="rounded-lg justify-center p-1 items-center border text-center border-light-border-100 dark:border-dark-border-100"
									onPress={expandEmojiKeyboard}
								>
									{emoji === '' ? (
										<MaterialIcons
											color={theme === 'dark' ? Colors.dark.txtcolor[200] : Colors.light.txtcolor[200]}
											size={24}
											name="tag-faces"
										/>
									) : (
										<Text className="text-xl">{emoji}</Text>
									)}
								</Pressable>
								<View className="flex-1 gap-4">
									<TextInput
										ref={inputRef}
										cursorColor={'#4ade80'}
										onChangeText={setInput}
										className="text-light-txtcolor-100 border-b-2 border-light-border-primary py-2 dark:border-dark-border-primary dark:text-dark-txtcolor-100"
										value={input}
										placeholder="What's happening?"
										placeholderTextColor={theme === 'dark' ? Colors.dark.inputtxt : Colors.light.inputtxt}
										underlineColorAndroid="transparent"
										autoFocus
										onFocus={() => bottomSheetRef.current?.close()}
									/>
									<Text className="text-light-txtcolor-200 text-justify dark:text-dark-txtcolor-200">
										Visible in chats to:
										<Text className="font-semibold text-light-txtcolor-primary dark:text-dark-txtcolor-primary">
											{' '}
											My contacts
										</Text>
									</Text>
								</View>
							</View>
							<View className="flex-1 border-t border-light-border-100 dark:border-dark-border-100">
								<Text className="font-semibold text-light-txtcolor-200 dark:text-dark-txtcolor-200 pt-2">
									Select
								</Text>
								<SelectionList options={options} onSelect={setAbout} />
							</View>
						</View>
						<SubmitButton text="Save" onSubmit={handleSubmit} />
					</View>
					<EmojiKeyboard onEmojiSelect={setEmoji} bottomSheetRef={bottomSheetRef} />
				</KeyboardAvoidingView>
			</SafeAreaView>
		</GestureHandlerRootView>
	);
};

export default AboutForm;
