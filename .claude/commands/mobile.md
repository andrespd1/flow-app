---
description: Load mobile development context and patterns
---

# Mobile Development Context

React Native + Expo SDK 54, React Navigation, React Intl

## Folder Structure
```
apps/mobile/src/
├── assets/           # Images, fonts, static resources
├── components/       # Reusable components
│   └── base/         # Low-level: Container, Stack, Text, Icon, SkeletonItem, PaginationDots, LoadingDots
├── constants/        # Mobile-only constants
├── hooks/            # Custom hooks (context consumers)
├── navigation/       # React Navigation (Stack, Tabs)
├── screens/          # Screen components
│   └── {ScreenName}/
│       ├── {ScreenName}Screen.tsx
│       ├── {ScreenName}Messages.ts      # react-intl messages
│       ├── components/                  # Screen-specific components (optional)
│       └── steps/ or tabs/              # Multi-step/tab screens (optional)
├── services/         # API clients
│   └── api.ts        # Base API class (singleton)
├── skeletons/        # Loading skeletons
├── theme/            # Theme system (colors, spacing, typography)
└── utils/            # Utility functions
```

## Key Rules

### 1. No Hardcoded Strings (Use react-intl)
```typescript
// Screen messages file
import { defineMessages } from 'react-intl';

export const CreateEventMessages = defineMessages({
  title: {
    id: 'createEvent.title',
    defaultMessage: 'Create Event',
  },
});

// In component
import { useIntl } from 'react-intl';
const intl = useIntl();
return <Text>{intl.formatMessage(CreateEventMessages.title)}</Text>;
```

### 2. No Hardcoded Colors (Use Theme)
```typescript
import { useTheme } from '@theme/context';

function MyComponent() {
  const { theme } = useTheme();
  return <View style={{ backgroundColor: theme.colors.background }} />;
}
```

**Adding Component Colors**:
Edit `apps/mobile/src/theme/colors.ts`:
```typescript
export const THEME_COLORS = {
  myNewComponent: {
    background: BASE_COLORS.neutral700,
    text: BASE_COLORS.white,
  },
};
```

### 3. Component Props
```typescript
interface MyComponentProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
}

function MyComponent({ title, onPress, variant = 'primary' }: MyComponentProps) {
  // ...
}
```

### 4. Styling
```typescript
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
});
```

### 5. Performance Hooks
Use when beneficial, not by default:
```typescript
// ✅ Good: Expensive computation
const sortedEvents = useMemo(() =>
  events.sort((a, b) => a.date - b.date),
  [events]
);

// ✅ Good: Callback passed to children
const handlePress = useCallback(() => {
  navigation.navigate('Details', { id });
}, [id, navigation]);

// ❌ Overkill: Simple operation
const fullName = useMemo(() => `${first} ${last}`, [first, last]);

// ✅ Better
const fullName = `${first} ${last}`;
```

## API Service Pattern
```typescript
// services/eventService.ts
class EventService {
  async getEvents(): Promise<GetEventsResponse> {
    return api.get<GetEventsResponse>('/api/events');
  }

  async createEvent(data: CreateEventRequest): Promise<EventResponse> {
    return api.post<EventResponse>('/api/events', data);
  }
}

export const eventService = new EventService();
```

## Loading States
```typescript
import { SkeletonItem } from '@components/base/SkeletonItem';

function EventCardSkeleton() {
  return (
    <View>
      <SkeletonItem width={200} height={20} />
      <SkeletonItem width={150} height={16} style={{ marginTop: 8 }} />
    </View>
  );
}
```

## Base Components
`base/` folder contains **low-level layout primitives only**:
- Container, Stack, Text, Icon
- SkeletonItem, PaginationDots, LoadingDots
- Does NOT include: Buttons, Inputs, Forms

## Common Patterns

### Self-Managing Components (with parent coordination)
```typescript
interface MyCarouselProps {
  onRefresh?: (refreshFn: () => Promise<void>) => void;
  onDataChange?: (hasData: boolean) => void;
}

const MyCarousel = ({ onRefresh, onDataChange }: MyCarouselProps) => {
  const [data, setData] = useState([]);

  const fetchData = useCallback(async () => {
    const response = await service.getData();
    setData(response.data);
  }, []);

  // Register refresh with parent
  useEffect(() => {
    if (onRefresh) onRefresh(fetchData);
  }, [onRefresh, fetchData]);

  // Notify parent of data changes
  useEffect(() => {
    if (onDataChange) onDataChange(data.length > 0);
  }, [data, onDataChange]);

  return <FlatList data={data} />;
};
```
