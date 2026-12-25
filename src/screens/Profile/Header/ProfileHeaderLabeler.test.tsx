import {type ModerationOpts} from '@bsky/sdk/moderation'
import {setupI18n} from '@lingui/core'
import {I18nProvider} from '@lingui/react'
import {render, screen} from '@testing-library/react-native'

import {type app} from '#/lexicons'
import {ProfileHeaderLabeler} from './ProfileHeaderLabeler'

jest.mock('#/features/profileLinks', () => {
  const {View, Text} =
    jest.requireActual<typeof import('react-native')>('react-native')
  return {
    ProfileHeaderLinks: ({
      profile,
    }: {
      profile: app.bsky.actor.defs.ProfileViewDetailed
    }) => (
      <View testID="profileHeaderLinks">
        {(profile.links ?? []).map(link => (
          <Text key={link.uri} testID="profileLinkPill">
            {link.title ?? link.url}
          </Text>
        ))}
      </View>
    ),
  }
})

jest.mock('#/state/cache/profile-shadow', () => ({
  useProfileShadow: <T,>(profile: T) => profile,
}))
jest.mock('#/state/queries/like', () => ({
  useLikeMutation: () => ({mutateAsync: jest.fn(), isPending: false}),
  useUnlikeMutation: () => ({mutateAsync: jest.fn(), isPending: false}),
}))
jest.mock('#/state/session', () => ({
  useSession: () => ({
    hasSession: true,
    currentAccount: {did: 'did:plc:labeler'},
  }),
  useRequireAuth: () => (fn: () => void) => fn(),
}))
jest.mock('#/state/queries/labeler', () => ({
  useLabelerSubscriptionMutation: () => ({
    mutateAsync: jest.fn(),
    variables: undefined,
    reset: jest.fn(),
  }),
}))
jest.mock('#/state/queries/preferences', () => ({
  usePreferencesQuery: () => ({data: undefined}),
}))
jest.mock('#/analytics', () => ({
  useAnalytics: () => ({
    metric: jest.fn(),
    logger: {error: jest.fn()},
  }),
}))
jest.mock('#/lib/haptics', () => ({
  useHaptics: () => ({
    tap: jest.fn(),
    confirm: jest.fn(),
  }),
}))
jest.mock('#/view/com/profile/ProfileMenu', () => ({
  ProfileMenu: () => null,
}))
jest.mock('#/features/inviteFriends', () => ({
  InviteFriendsDialog: () => null,
}))
jest.mock('./Shell', () => {
  const {View} =
    jest.requireActual<typeof import('react-native')>('react-native')
  return {
    ProfileHeaderShell: ({children}: {children: React.ReactNode}) => (
      <View>{children}</View>
    ),
  }
})
jest.mock('./DisplayName', () => ({
  ProfileHeaderDisplayName: () => null,
}))
jest.mock('./Handle', () => ({
  ProfileHeaderHandle: () => null,
}))
jest.mock('./Metrics', () => ({
  ProfileHeaderMetrics: () => null,
}))
jest.mock('./EditProfileDialog', () => ({
  EditProfileDialog: () => null,
}))
jest.mock('#/components/dms/MessageProfileButton', () => ({
  MessageProfileButton: () => null,
}))
jest.mock('#/components/Prompt', () => ({
  usePromptControl: () => ({open: jest.fn(), close: jest.fn()}),
  Basic: () => null,
  Outer: () => null,
  Content: () => null,
  TitleText: () => null,
  DescriptionText: () => null,
  Actions: () => null,
  Action: () => null,
}))
jest.mock('#/alf', () => {
  const atoms = new Proxy(
    {},
    {
      get: () => ({}),
    },
  )
  return {
    atoms,
    tokens: {color: {temp_purple: '#7c3aed', temp_purple_dark: '#6d28d9'}},
    useTheme: () => ({
      atoms: {text_contrast_medium: {color: '#666'}},
      palette: {
        contrast_25: '#f5f5f5',
        contrast_50: '#eee',
        contrast_700: '#333',
        negative_400: '#f00',
        white: '#fff',
      },
    }),
  }
})
jest.mock('#/components/Button', () => {
  const {Pressable, Text} =
    jest.requireActual<typeof import('react-native')>('react-native')
  return {
    Button: ({
      children,
      testID,
    }: {
      children: React.ReactNode
      testID?: string
    }) => (
      <Pressable testID={testID} accessibilityRole="button">
        <Text>{children}</Text>
      </Pressable>
    ),
    ButtonIcon: () => null,
    ButtonText: ({children}: {children: React.ReactNode}) => (
      <Text>{children}</Text>
    ),
  }
})
jest.mock('#/components/Link', () => ({Link: () => null}))
jest.mock('#/components/RichText', () => ({RichText: () => null}))
jest.mock('#/components/Typography', () => ({
  Text: jest.requireActual<typeof import('react-native')>('react-native').Text,
}))
jest.mock('#/components/Toast', () => ({show: jest.fn()}))
jest.mock('#/components/Dialog', () => ({
  useDialogControl: () => ({open: jest.fn(), close: jest.fn()}),
}))
jest.mock('../components/GermButton', () => ({
  GermButton: () => null,
  isGermButtonShown: () => false,
}))
jest.mock('#/lib/moderation', () => ({
  isAppLabeler: () => true,
}))

const i18n = setupI18n({locale: 'en', messages: {en: {}}})

const moderationOpts: ModerationOpts = {
  userDid: 'did:plc:viewer',
  prefs: {
    adultContentEnabled: true,
    labels: {},
    labelers: [],
    mutedWords: [],
    hiddenPosts: [],
  },
}

const linkView: app.bsky.actor.defs.ProfileLinkView = {
  uri: 'at://did:plc:labeler/app.bsky.actor.link/abc',
  cid: 'bafyreiexample',
  url: 'https://example.com',
  title: 'My site',
}

function makeProfile(): app.bsky.actor.defs.ProfileViewDetailed {
  return {
    did: 'did:plc:labeler',
    handle: 'labeler.test',
    links: [linkView],
    associated: {labeler: true},
  }
}

function makeLabeler(): app.bsky.labeler.defs.LabelerViewDetailed {
  return {
    uri: 'at://did:plc:labeler/app.bsky.labeler.service/self',
    cid: 'bafyreilabeler',
    creator: {
      did: 'did:plc:labeler',
      handle: 'labeler.test',
    },
    likeCount: 0,
  } as unknown as app.bsky.labeler.defs.LabelerViewDetailed
}

function renderLabelerHeader() {
  return render(
    <I18nProvider i18n={i18n}>
      <ProfileHeaderLabeler
        profile={makeProfile()}
        labeler={makeLabeler()}
        descriptionRT={null}
        moderationOpts={moderationOpts}
      />
    </I18nProvider>,
  )
}

describe('ProfileHeaderLabeler', () => {
  it('renders saved profile links like the standard profile header', () => {
    renderLabelerHeader()
    expect(screen.getByTestId('profileHeaderLinks')).toBeTruthy()
    expect(screen.getByText('My site')).toBeTruthy()
  })
})
