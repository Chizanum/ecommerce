import { Easing } from 'react-native-reanimated';

export const MOTION = {
    DURATION: 300,
    EASING: {
        ENTER: Easing.out(Easing.exp),
        EXIT: Easing.in(Easing.exp),
    },
} as const;
