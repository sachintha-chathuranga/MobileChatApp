import {User} from '@/src/constants/types';
import {useStorageState} from '@/src/hooks/useStorageState';
import {RefObject, createContext, useCallback, useContext, useRef, useState, type PropsWithChildren} from 'react';
import {logOutCall} from '../services/apiCalls';

const AuthContext = createContext<{
	signIn: (user: User, accToken: string, refToken: string) => void;
	signOut: () => Promise<number | null>;
	user: User | null;
	loadingUser: boolean;
	refreshToken: string | null;
	accessTokenRef: RefObject<string | null> | null;
	accessToken: string | null;
	updateAccessToken: (token: string | null) => void;
	setUser: (user: User | null) => void;
	isLogouting: boolean;
}>({
	signIn: () => null,
	signOut: async () => null,
	user: null,
	loadingUser: true,
	refreshToken: null,
	accessTokenRef: null,
	accessToken: null,
	updateAccessToken: () => null,
	setUser: () => null,
	isLogouting: false,
});

// Use this hook to access the user info.
export function useAuth() {
	const value = useContext(AuthContext);
	if (!value) {
		throw new Error('useAuth must be wrapped in a <AuthProvider />');
	}
	return value;
}

export function AuthProvider({children}: PropsWithChildren) {
	const [refreshToken, setRefreshToken, loadingRefreshToken, removeRefToken] = useStorageState<string>('REF_TOKEN');
	const [user, setUser, loadingUser, removeUser] = useStorageState<User>('USER');
	const [accessToken, setAccessToken] = useState<string | null>(null);
	const accessTokenRef = useRef<string | null>(null);
	const [isLogouting, setLogouting] = useState(false);

	const updateAccessToken = (newToken: string | null) => {
		accessTokenRef.current = newToken;
		setAccessToken(newToken);
	};

	const signIn = useCallback((logedUser: User, accToken: string, refToken: string) => {
		updateAccessToken(accToken);
		setRefreshToken(refToken);
		setUser(logedUser);
	}, []);

	const signOut = useCallback(async () => {
		setLogouting(true);
		return await logOutCall(Number(user?.user_id)).then((data) => {
			setLogouting(false);
			if (!data) return null;
			removeUser();
			removeRefToken();
			updateAccessToken(null);
			return data;
		});
	}, [user?.user_id]);

	return (
		<AuthContext.Provider
			value={{
				signIn,
				signOut,
				user,
				loadingUser,
				refreshToken,
				accessTokenRef,
				accessToken,
				updateAccessToken,
				setUser,
				isLogouting,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
}
