import {ThemeType} from '../constants/types';
import {AppAlert} from './appAlert';

const handleError = (error: any) => {
	console.log(error)
	if (!error?.response) {
		AppAlert.alert('Server Error', 'Server does not respond!');
	} else if (error.response?.data) {
		AppAlert.alert('Message', error.response.data);
	} else {
		AppAlert.alert('Network Error', 'Check your Internet Connection');
	}
};

export default handleError;
