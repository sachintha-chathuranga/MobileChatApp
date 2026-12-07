import {Colors} from '@/src/constants/theme';
import {AboutItem} from '@/src/constants/types';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {useColorScheme} from 'nativewind';
import React, {memo, useState} from 'react';
import {Pressable, ScrollView, Text, View} from 'react-native';

interface SelectionListProps {
	options: AboutItem[];
	onSelect: (item: AboutItem) => void;
}

const SelectionList: React.FC<SelectionListProps> = ({options, onSelect}) => {
	const [selected, setSelected] = useState<number | null>(null);
	const {colorScheme} = useColorScheme();

	const handleSelected = (item: AboutItem) => {
		setSelected(item.id);
		onSelect(item);
	};

	return (
		<ScrollView
			automaticallyAdjustKeyboardInsets={true}
			showsVerticalScrollIndicator={false}
			disableScrollViewPanResponder={true}
			contentContainerClassName="py-2 px-2"
		>
			{options.map((item) => (
				<Pressable
					key={item.id}
					onPress={() => handleSelected(item)}
					className="flex-row items-center justify-between p-2"
				>
					<View className="flex-row items-center gap-3">
						<Text className="text-2xl">{item.emoji}</Text>
						<Text className="text-base text-light-txtcolor-100 dark:text-dark-txtcolor-100">{item.label}</Text>
					</View>

					{selected === item.id && (
						<MaterialCommunityIcons
							name="check"
							size={22}
							color={colorScheme === 'dark' ? Colors.dark.txtcolor.primary : Colors.light.txtcolor.primary}
						/>
					)}
				</Pressable>
			))}
		</ScrollView>
	);
};

export default memo(SelectionList);
