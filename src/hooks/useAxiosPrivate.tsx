import {useAuth} from '@/src/context/authContext';
import {getNewToken} from '@/src/services/apiCalls';
import {axiosPublic} from '@/src/services/requestConfig';
import {AxiosResponse} from 'axios';
import {router} from 'expo-router';
import {useEffect} from 'react';
import {useSocket} from '../context/socketContext';

let promissRequest: Promise<string | null> | null = null;

const useAxiosPrivate = () => {
	const {accessTokenRef, updateAccessToken, refreshToken, signOut} = useAuth();
	const {disconnectSocket} = useSocket();

	useEffect(() => {
		const requestIntercept = axiosPublic.interceptors.request.use(
			(config: any) => {
				if (!config.headers['Authorization']) {
					config.headers['Authorization'] = `Bearer ${accessTokenRef?.current}`;
				}
				return config;
			},
			(error: any) => Promise.reject(error)
		);

		const responseIntercept = axiosPublic.interceptors.response.use(
			(response: AxiosResponse) => response,
			async (err: any) => {
				const prevRequest = err?.config;
				if (err?.response?.status === 403 && !prevRequest?.sent) {
					prevRequest.sent = true;
					if (!promissRequest) {
						promissRequest = getNewToken(refreshToken).finally(() => {
							promissRequest = null;
						});
					}
					const newAccessToken = await promissRequest;
					if (newAccessToken) {
						updateAccessToken(newAccessToken);
						prevRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
						return axiosPublic(prevRequest);
					}
					signOut().then((data) => {
						if (!data) return;
						disconnectSocket();
						router.dismissAll();
					});
				}
				return Promise.reject(err);
			}
		);

		return () => {
			axiosPublic.interceptors.request.eject(requestIntercept);
			axiosPublic.interceptors.response.eject(responseIntercept);
		};
	}, [refreshToken, disconnectSocket]);

	return axiosPublic;
};

export default useAxiosPrivate;
