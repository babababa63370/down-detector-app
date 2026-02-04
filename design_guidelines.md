# Down Detector - Mobile App Design Guidelines

## Brand Identity

**Purpose**: Real-time uptime monitoring tool that alerts users immediately when their monitored services go down.

**Aesthetic Direction**: Bold/striking with mission-critical clarity. High-contrast status indicators (green/red) that are instantly readable. Clean, technical aesthetic that feels reliable and professional, not playful. Think Bloomberg Terminal meets modern mobile - dense information presented clearly.

**Memorable Element**: Animated pulse indicator on the Dashboard showing real-time monitoring status. When all services are up, a subtle green pulse. When any service is down, an urgent red pulse that demands attention.

## Navigation Architecture

**Root Navigation**: Tab Bar (4 tabs)
- **Dashboard** - Real-time overview with graphs and status summary
- **Targets** - List of all monitored URLs
- **Add Target** - Form to add new monitoring targets (center tab with + icon)
- **Settings** - App preferences and profile

## Screen-by-Screen Specifications

### 1. Dashboard Screen
**Purpose**: At-a-glance view of all monitored services health.

**Layout**:
- Header: Transparent, left: app title "Down Detector", right: refresh button
- Content: Scrollable with top inset = headerHeight + Spacing.xl
- Floating: None
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
- Status summary card: Shows "X/Y services up" with percentage uptime
- Response time line chart: 24-hour view showing average response times
- Recent incidents list: Cards showing down events with timestamps
- Empty state: "No targets monitored" illustration with CTA to add first target

### 2. Targets Screen
**Purpose**: Manage all monitored URLs.

**Layout**:
- Header: Transparent, title "Targets", right: search icon (opens search bar)
- Content: FlatList with pull-to-refresh
- Top inset: headerHeight + Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
- Target cards: Show URL, name, current status badge (up/down), last check time, response time
- Tap card → navigates to Target Detail screen
- Swipe left → Delete action
- Empty state: "No targets yet" illustration

### 3. Add Target Screen (Modal)
**Purpose**: Add new URL to monitor.

**Layout**:
- Header: Non-transparent white, left: Cancel, title "Add Target", right: Save (blue, enabled when form valid)
- Content: Scrollable form with keyboard-aware scroll
- Top inset: Spacing.xl
- Bottom inset: keyboard height OR Spacing.xl

**Components**:
- URL input field (with https:// prefix helper text)
- Name input field (optional)
- "Save" button in header, "Cancel" dismisses modal

### 4. Target Detail Screen (Pushed)
**Purpose**: View detailed monitoring history for a single target.

**Layout**:
- Header: Non-transparent, left: back arrow, title: target name, right: delete icon (trash)
- Content: Scrollable
- Top inset: Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
- Status header card: Large status badge, URL, last checked timestamp
- Response time graph: Line chart showing 7-day response time trend
- Check history list: Timestamp, status, response time for recent checks
- Delete confirmation alert: "Are you sure?" with Cancel/Delete actions

### 5. Settings Screen
**Purpose**: App configuration and user preferences.

**Layout**:
- Header: Transparent, title "Settings"
- Content: Scrollable grouped list
- Top inset: headerHeight + Spacing.xl
- Bottom inset: tabBarHeight + Spacing.xl

**Components**:
- Profile section: Avatar (generated), display name input
- Notifications toggle: Enable/disable push notifications
- Check interval selector: 1 min / 5 min / 15 min options
- API key input: Secure text field for https://api.meonix.me API key
- About section: App version, privacy policy link

## Color Palette

**Primary**: #FF3B30 (Red) - Alerts, down status, critical actions
**Success**: #34C759 (Green) - Up status, healthy services
**Warning**: #FF9500 (Orange) - Degraded performance
**Background**: #000000 (Pure black) - High contrast for status readability
**Surface**: #1C1C1E (Dark gray) - Cards and elevated surfaces
**Text Primary**: #FFFFFF (White) - Maximum contrast
**Text Secondary**: #8E8E93 (Gray) - Supporting text
**Border**: #38383A (Subtle gray) - Dividers

## Typography

**Font**: System font (SF Pro for iOS, Roboto for Android)
- Display: Bold, 28pt - Screen titles
- Title: Semibold, 20pt - Card headers
- Body: Regular, 16pt - Primary content
- Caption: Regular, 13pt - Timestamps, metadata
- Badge: Bold, 12pt - Status labels

## Visual Design

- Status badges: Rounded rectangles with solid color fills (no borders), white text
- Cards: Dark surface color with 12pt border radius, NO shadows
- Buttons: Bold text, 48pt minimum touch target
- Charts: Use primary (red) for down events, success (green) for up/healthy data
- Icons: Feather icon set, 24pt size
- All touchable elements: Reduce opacity to 0.6 on press

## Assets to Generate

1. **icon.png** - App icon featuring a minimalist heartbeat/pulse line graphic in red on black background
   - WHERE USED: Device home screen

2. **splash-icon.png** - Same heartbeat graphic, centered
   - WHERE USED: App launch screen

3. **empty-dashboard.png** - Illustration of a flatline heartbeat monitor with "No targets monitored" message
   - WHERE USED: Dashboard screen when no targets exist

4. **empty-targets.png** - Illustration of a radar/monitoring screen with "Start monitoring your services"
   - WHERE USED: Targets screen when list is empty

5. **avatar-default.png** - Simple user silhouette icon on dark circle background
   - WHERE USED: Settings screen profile section

6. **success-checkmark.png** - Large green checkmark illustration for confirmation
   - WHERE USED: After successfully adding a target

All illustrations: Minimal line art style in neon green/red on transparent background, matching the bold technical aesthetic.