export interface FlutterFileEntry {
  path: string;
  layer:
    | 'Project & Firebase'
    | 'Core & Theme'
    | 'Auth'
    | 'Home & Products'
    | 'Cart & Orders'
    | 'Profile & Admin';
  title: string;
  description: string;
  language: 'dart' | 'yaml' | 'json' | 'markdown' | 'rules';
  code: string;
}

export const FLUTTER_CORE_FILES: FlutterFileEntry[] = [
  {
    path: 'ARCHITECTURE.md',
    layer: 'Project & Firebase',
    title: 'Clean Architecture & Folder Structure',
    description:
      'Complete FreshFruit Flutter 3.24+ Clean Architecture directory layout, Riverpod state management strategy, Firebase integration checklist, and production best practices.',
    language: 'markdown',
    code: `# FreshFruit — Flutter Material Design 3 Clean Architecture

## 1. Complete Folder Structure

\`\`\`text
freshfruit/
├── android/ & ios/
├── firebase/
│   ├── firestore_schema.json
│   └── firestore.rules
├── pubspec.yaml
└── lib/
    ├── main.dart
    ├── firebase_options.dart                  # Generated via flutterfire configure
    ├── core/
    │   ├── constants/
    │   │   └── firestore_paths.dart
    │   ├── errors/
    │   │   └── app_exception.dart
    │   ├── router/
    │   │   └── app_router.dart                # GoRouter + StatefulShellRoute (MD3 NavBar)
    │   ├── services/
    │   │   ├── notification_service.dart      # FCM + flutter_local_notifications
    │   │   └── storage_service.dart           # Firebase Storage image uploads
    │   ├── theme/
    │   │   └── app_theme.dart                 # Fresh & Natural MD3 ColorScheme + Inter/Outfit
    │   └── widgets/
    │       ├── app_network_image.dart
    │       └── quantity_stepper.dart
    └── features/
        ├── auth/
        │   ├── data/auth_repository.dart
        │   ├── domain/user_model.dart
        │   └── presentation/
        │       ├── auth_provider.dart
        │       └── login_screen.dart          # Mobile OTP + Email Login
        ├── home/
        │   └── presentation/home_screen.dart  # Search, Categories, Offers, Featured
        ├── products/
        │   ├── data/product_repository.dart
        │   ├── domain/product_model.dart
        │   └── presentation/
        │       ├── product_providers.dart
        │       └── product_detail_screen.dart
        ├── cart/
        │   ├── domain/cart_item_model.dart
        │   └── presentation/
        │       ├── cart_provider.dart
        │       └── cart_screen.dart
        ├── orders/
        │   ├── data/order_repository.dart
        │   ├── domain/order_model.dart
        │   └── presentation/
        │       ├── order_provider.dart
        │       └── orders_screen.dart         # History + Live Status Stepper
        ├── profile/
        │   └── presentation/
        │       └── profile_screen.dart        # Edit profile, Saved addresses, Logout
        └── admin/
            └── presentation/
                └── admin_dashboard_screen.dart # Add/Update/Delete fruits + View orders
\`\`\`

## 2. Production Best Practices Applied

1. **Feature-First Clean Architecture**: Domain models are framework-agnostic; Repositories isolate Cloud Firestore & Firebase Storage SDK calls; Presentation consumes Riverpod AsyncNotifiers.
2. **Material Design 3 Tokens**: Uses \`ColorScheme.fromSeed\` overridden with exact Fresh & Natural MD3 tokens (\`#006E1C\` primary orchard green, \`#FF9800\` citrus accent, \`#FBF9F8\` warm surface).
3. **Transactional Stock Integrity**: \`OrderRepository.placeOrder()\` runs a Firestore \`runTransaction\` to decrement \`stockKg\` atomically and prevent overselling.
4. **Offline Persistence & Image Caching**: Firestore persistence enabled out of the box + \`CachedNetworkImage\` for smooth scrolling.
5. **Accessibility**: Minimum 48x48dp touch targets, semantic labels on weight steppers, WCAG AA contrast (\`#006E1C\` on white).`,
  },
  {
    path: 'pubspec.yaml',
    layer: 'Project & Firebase',
    title: 'Flutter Dependencies (pubspec.yaml)',
    description:
      'Latest stable Flutter dependencies: Riverpod, GoRouter, Firebase Auth/Firestore/Storage/Messaging, Google Fonts, CachedNetworkImage, ImagePicker.',
    language: 'yaml',
    code: `name: freshfruit
description: FreshFruit local fruit delivery app with Material Design 3 and Firebase.
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.5.0 <4.0.0'
  flutter: '>=3.24.0'

dependencies:
  flutter:
    sdk: flutter

  # State Management & Routing
  flutter_riverpod: ^2.6.1
  go_router: ^14.6.2

  # Firebase Suite
  firebase_core: ^3.8.1
  firebase_auth: ^5.3.4
  cloud_firestore: ^5.5.1
  firebase_storage: ^12.3.7
  firebase_messaging: ^15.1.6
  flutter_local_notifications: ^18.0.1

  # UI, Typography & Media
  google_fonts: ^6.2.1
  cached_network_image: ^3.4.1
  image_picker: ^1.1.2
  intl: ^0.19.0
  uuid: ^4.5.1

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^5.0.0

flutter:
  uses-material-design: true`,
  },
  {
    path: 'firebase/firestore_schema.json',
    layer: 'Project & Firebase',
    title: 'Cloud Firestore Collections Structure',
    description:
      'Document schemas for users, subcollection addresses, products, orders, offers, and FCM device tokens.',
    language: 'json',
    code: `{
  "collections": {
    "users/{uid}": {
      "uid": "string",
      "name": "string",
      "email": "string",
      "phone": "string (E.164 e.g. +919820451230)",
      "role": "'customer' | 'admin'",
      "fcmTokens": ["string"],
      "createdAt": "timestamp",
      "subcollections": {
        "addresses/{addressId}": {
          "id": "string",
          "label": "'Home' | 'Work' | 'Other'",
          "recipientName": "string",
          "phone": "string",
          "street": "string",
          "city": "string",
          "postalCode": "string",
          "isDefault": "boolean"
        }
      }
    },
    "products/{productId}": {
      "id": "string",
      "name": "string",
      "category": "'Tropical' | 'Berries' | 'Orchard' | 'Citrus' | 'Avocados & Daily'",
      "pricePerKg": "number (double)",
      "originalPricePerKg": "number | null",
      "stockKg": "number (double)",
      "imageUrl": "string (Firebase Storage HTTPS URL)",
      "origin": "string",
      "harvestNote": "string",
      "nutritionHighlight": "string",
      "description": "string",
      "isFeatured": "boolean",
      "isOffer": "boolean",
      "offerLabel": "string | null",
      "rating": "number",
      "reviewCount": "integer",
      "updatedAt": "timestamp"
    },
    "orders/{orderId}": {
      "id": "string",
      "userId": "string (indexed)",
      "customerName": "string",
      "customerPhone": "string",
      "deliveryAddress": "map<AddressModel>",
      "items": [
        {
          "productId": "string",
          "name": "string",
          "imageUrl": "string",
          "pricePerKg": "number",
          "quantityKg": "number",
          "lineTotal": "number"
        }
      ],
      "subtotal": "number",
      "deliveryFee": "number",
      "discount": "number",
      "total": "number",
      "paymentMethod": "'Card / UPI' | 'Cash on Delivery'",
      "status": "'placed' | 'packing' | 'outForDelivery' | 'delivered' | 'cancelled'",
      "estimatedDelivery": "string",
      "createdAt": "timestamp"
    },
    "offers/{offerId}": {
      "id": "string",
      "title": "string",
      "subtitle": "string",
      "promoCode": "string",
      "discountPercent": "integer",
      "active": "boolean"
    }
  }
}`,
  },
  {
    path: 'firebase/firestore.rules',
    layer: 'Project & Firebase',
    title: 'Firestore Security Rules (RBAC)',
    description:
      'Production security rules enforcing user ownership for profiles/orders and strict Admin role validation for product CRUD and order status updates.',
    language: 'rules',
    code: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() {
      return request.auth != null;
    }

    function isOwner(uid) {
      return isSignedIn() && request.auth.uid == uid;
    }

    function isAdmin() {
      return isSignedIn() &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Users & saved addresses
    match /users/{uid} {
      allow read: if isOwner(uid) || isAdmin();
      allow create: if isOwner(uid) && request.resource.data.role == 'customer';
      allow update: if isOwner(uid) && request.resource.data.role == resource.data.role;

      match /addresses/{addressId} {
        allow read, write: if isOwner(uid);
      }
    }

    // Products catalog: public read, admin-only write
    match /products/{productId} {
      allow read: if true;
      allow create, update, delete: if isAdmin();
    }

    // Seasonal offers: public read, admin-only write
    match /offers/{offerId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    // Orders: customer creates & reads own; admin reads & updates all
    match /orders/{orderId} {
      allow read: if isAdmin() || (isSignedIn() && resource.data.userId == request.auth.uid);
      allow create: if isSignedIn()
        && request.resource.data.userId == request.auth.uid
        && request.resource.data.status == 'placed'
        && request.resource.data.total > 0;
      allow update: if isAdmin();
      allow delete: if false;
    }
  }
}`,
  },
  {
    path: 'lib/main.dart',
    layer: 'Core & Theme',
    title: 'App Entrypoint & Firebase Init',
    description:
      'Initializes Firebase Core, registers FCM background handler, sets up Riverpod ProviderScope, and launches MaterialApp.router.',
    language: 'dart',
    code: `import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'core/router/app_router.dart';
import 'core/services/notification_service.dart';
import 'core/theme/app_theme.dart';
import 'firebase_options.dart';

@pragma('vm:entry-point')
Future<void> _firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
  debugPrint('Background notification received: \${message.messageId}');
}

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );

  FirebaseMessaging.onBackgroundMessage(_firebaseMessagingBackgroundHandler);

  final container = ProviderContainer();
  await container.read(notificationServiceProvider).initialize();

  runApp(
    UncontrolledProviderScope(
      container: container,
      child: const FreshFruitApp(),
    ),
  );
}

class FreshFruitApp extends ConsumerWidget {
  const FreshFruitApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(appRouterProvider);

    return MaterialApp.router(
      title: 'FreshFruit',
      debugShowCheckedModeBanner: false,
      theme: FreshFruitTheme.lightTheme,
      routerConfig: router,
    );
  }
}`,
  },
  {
    path: 'lib/core/theme/app_theme.dart',
    layer: 'Core & Theme',
    title: 'Material Design 3 Theme (Fresh & Natural)',
    description:
      'Complete ThemeData using Material 3, Fresh & Natural green-orange ColorScheme tokens, Outfit/Plus Jakarta Sans typography, pill buttons, and rounded cards.',
    language: 'dart',
    code: `import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class FreshFruitTheme {
  // Fresh & Natural MD3 Color Tokens
  static const Color primaryGreen = Color(0xFF006E1C);
  static const Color primaryContainer = Color(0xFF4CAF50);
  static const Color primaryFixed = Color(0xFF94F990);
  static const Color secondaryOrange = Color(0xFF8B5000);
  static const Color secondaryContainer = Color(0xFFFF9800);
  static const Color secondaryFixed = Color(0xFFFFDCBE);
  static const Color tertiaryLime = Color(0xFF3E6A00);
  static const Color surfaceWarm = Color(0xFFFBF9F8);
  static const Color surfaceContainerLow = Color(0xFFF6F3F2);
  static const Color surfaceContainer = Color(0xFFF0EDED);
  static const Color onSurface = Color(0xFF1B1C1C);
  static const Color onSurfaceVariant = Color(0xFF3F4A3C);
  static const Color outlineVariant = Color(0xFFBECAB9);
  static const Color errorRed = Color(0xFFBA1A1A);

  static ThemeData get lightTheme {
    final baseScheme = ColorScheme.fromSeed(
      seedColor: primaryGreen,
      brightness: Brightness.light,
      primary: primaryGreen,
      onPrimary: Colors.white,
      primaryContainer: primaryFixed,
      onPrimaryContainer: const Color(0xFF002204),
      secondary: secondaryOrange,
      onSecondary: Colors.white,
      secondaryContainer: secondaryFixed,
      onSecondaryContainer: const Color(0xFF2C1600),
      tertiary: tertiaryLime,
      surface: surfaceWarm,
      onSurface: onSurface,
      onSurfaceVariant: onSurfaceVariant,
      outlineVariant: outlineVariant,
      error: errorRed,
    );

    final textTheme = GoogleFonts.plusJakartaSansTextTheme().copyWith(
      displayLarge: GoogleFonts.outfit(
        fontSize: 32,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.5,
        color: onSurface,
      ),
      headlineMedium: GoogleFonts.outfit(
        fontSize: 22,
        fontWeight: FontWeight.w600,
        color: onSurface,
      ),
      titleLarge: GoogleFonts.outfit(
        fontSize: 18,
        fontWeight: FontWeight.w600,
        color: onSurface,
      ),
      titleMedium: GoogleFonts.plusJakartaSans(
        fontSize: 16,
        fontWeight: FontWeight.w600,
        color: onSurface,
      ),
      bodyLarge: GoogleFonts.plusJakartaSans(
        fontSize: 16,
        fontWeight: FontWeight.w400,
        color: onSurface,
      ),
      bodyMedium: GoogleFonts.plusJakartaSans(
        fontSize: 14,
        fontWeight: FontWeight.w400,
        color: onSurfaceVariant,
      ),
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: baseScheme,
      scaffoldBackgroundColor: surfaceWarm,
      textTheme: textTheme,
      appBarTheme: const AppBarTheme(
        backgroundColor: surfaceWarm,
        foregroundColor: onSurface,
        elevation: 0,
        scrolledUnderElevation: 2,
        centerTitle: false,
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: surfaceContainerLow,
        indicatorColor: primaryFixed,
        height: 76,
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final isSelected = states.contains(WidgetState.selected);
          return GoogleFonts.plusJakartaSans(
            fontSize: 12,
            fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
            color: isSelected ? primaryGreen : onSurfaceVariant,
          );
        }),
      ),
      cardTheme: CardThemeData(
        color: surfaceContainerLow,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          minimumSize: const Size(48, 48),
          shape: const StadiumBorder(),
          textStyle: GoogleFonts.plusJakartaSans(
            fontSize: 14,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          minimumSize: const Size(48, 48),
          shape: const StadiumBorder(),
          side: const BorderSide(color: primaryGreen, width: 1.5),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: surfaceContainer,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: BorderSide.none,
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: primaryGreen, width: 2),
        ),
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 16,
          vertical: 14,
        ),
      ),
    );
  }
}`,
  },
  {
    path: 'lib/core/router/app_router.dart',
    layer: 'Core & Theme',
    title: 'GoRouter Navigation & Auth Guard',
    description:
      'Declarative routing with MD3 NavigationBar shell (Store, Cart, Orders, Profile), Product detail deep links, Login, and Admin guard.',
    language: 'dart',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../features/admin/presentation/admin_dashboard_screen.dart';
import '../../features/auth/presentation/auth_provider.dart';
import '../../features/auth/presentation/login_screen.dart';
import '../../features/cart/presentation/cart_provider.dart';
import '../../features/cart/presentation/cart_screen.dart';
import '../../features/home/presentation/home_screen.dart';
import '../../features/orders/presentation/orders_screen.dart';
import '../../features/products/presentation/product_detail_screen.dart';
import '../../features/profile/presentation/profile_screen.dart';

final _rootNavigatorKey = GlobalKey<NavigatorState>();

final appRouterProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authStateProvider);

  return GoRouter(
    navigatorKey: _rootNavigatorKey,
    initialLocation: '/home',
    redirect: (context, state) {
      final isLoggedIn = authState.valueOrNull != null;
      final isLoggingIn = state.matchedLocation == '/login';

      if (!isLoggedIn && !isLoggingIn) return '/login';
      if (isLoggedIn && isLoggingIn) return '/home';
      return null;
    },
    routes: [
      GoRoute(
        path: '/login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: '/product/:id',
        parentNavigatorKey: _rootNavigatorKey,
        builder: (context, state) => ProductDetailScreen(
          productId: state.pathParameters['id']!,
        ),
      ),
      GoRoute(
        path: '/admin',
        parentNavigatorKey: _rootNavigatorKey,
        builder: (context, state) => const AdminDashboardScreen(),
      ),
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) {
          return _MainShellScaffold(navigationShell: navigationShell);
        },
        branches: [
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/home',
                builder: (context, state) => const HomeScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/cart',
                builder: (context, state) => const CartScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/orders',
                builder: (context, state) => const OrdersScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/profile',
                builder: (context, state) => const ProfileScreen(),
              ),
            ],
          ),
        ],
      ),
    ],
  );
});

class _MainShellScaffold extends ConsumerWidget {
  const _MainShellScaffold({required this.navigationShell});
  final StatefulNavigationShell navigationShell;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final cartCount = ref.watch(cartProvider).length;

    return Scaffold(
      body: navigationShell,
      bottomNavigationBar: NavigationBar(
        selectedIndex: navigationShell.currentIndex,
        onDestinationSelected: (index) {
          navigationShell.goBranch(
            index,
            initialLocation: index == navigationShell.currentIndex,
          );
        },
        destinations: [
          const NavigationDestination(
            icon: Icon(Icons.storefront_outlined),
            selectedIcon: Icon(Icons.storefront),
            label: 'Store',
          ),
          NavigationDestination(
            icon: Badge(
              isLabelVisible: cartCount > 0,
              label: Text('\$cartCount'),
              child: const Icon(Icons.shopping_bag_outlined),
            ),
            selectedIcon: Badge(
              isLabelVisible: cartCount > 0,
              label: Text('\$cartCount'),
              child: const Icon(Icons.shopping_bag),
            ),
            label: 'Cart',
          ),
          const NavigationDestination(
            icon: Icon(Icons.local_shipping_outlined),
            selectedIcon: Icon(Icons.local_shipping),
            label: 'Orders',
          ),
          const NavigationDestination(
            icon: Icon(Icons.person_outline),
            selectedIcon: Icon(Icons.person),
            label: 'Profile',
          ),
        ],
      ),
    );
  }
}`,
  },
  {
    path: 'lib/core/services/notification_service.dart',
    layer: 'Core & Theme',
    title: 'FCM Push Notifications Service',
    description:
      'Handles Firebase Cloud Messaging permission requests, foreground local notifications, token persistence, and seasonal offers topic subscription.',
    language: 'dart',
    code: `import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

final notificationServiceProvider = Provider<NotificationService>((ref) {
  return NotificationService(
    FirebaseMessaging.instance,
    FlutterLocalNotificationsPlugin(),
  );
});

class NotificationService {
  NotificationService(this._messaging, this._localNotifications);

  final FirebaseMessaging _messaging;
  final FlutterLocalNotificationsPlugin _localNotifications;

  static const _channel = AndroidNotificationChannel(
    'freshfruit_orders',
    'Order & Harvest Alerts',
    description: 'Real-time fruit delivery updates and seasonal harvest drops.',
    importance: Importance.high,
  );

  Future<void> initialize() async {
    await _messaging.requestPermission(
      alert: true,
      badge: true,
      sound: true,
    );

    const androidSettings =
        AndroidInitializationSettings('@mipmap/ic_launcher');
    const iosSettings = DarwinInitializationSettings();
    await _localNotifications.initialize(
      const InitializationSettings(android: androidSettings, iOS: iosSettings),
    );

    await _localNotifications
        .resolvePlatformSpecificImplementation<
            AndroidFlutterLocalNotificationsPlugin>()
        ?.createNotificationChannel(_channel);

    // Subscribe to local orchard harvest deals
    await _messaging.subscribeToTopic('seasonal_offers');

    // Sync device token for targeted order tracking notifications
    final token = await _messaging.getToken();
    if (token != null) {
      await _saveTokenToFirestore(token);
    }
    _messaging.onTokenRefresh.listen(_saveTokenToFirestore);

    // Show notification banner while app is in foreground
    FirebaseMessaging.onMessage.listen((RemoteMessage message) {
      final notification = message.notification;
      if (notification == null) return;

      _localNotifications.show(
        notification.hashCode,
        notification.title,
        notification.body,
        NotificationDetails(
          android: AndroidNotificationDetails(
            _channel.id,
            _channel.name,
            channelDescription: _channel.description,
            importance: Importance.high,
            priority: Priority.high,
          ),
        ),
      );
    });
  }

  Future<void> _saveTokenToFirestore(String token) async {
    final uid = FirebaseAuth.instance.currentUser?.uid;
    if (uid == null) return;

    await FirebaseFirestore.instance.collection('users').doc(uid).set(
      {
        'fcmTokens': FieldValue.arrayUnion([token]),
      },
      SetOptions(merge: true),
    );
  }
}`,
  },
  {
    path: 'lib/core/services/storage_service.dart',
    layer: 'Core & Theme',
    title: 'Firebase Storage Fruit Image Uploader',
    description:
      'Uploads fruit photography from Admin mobile gallery/camera to Firebase Storage and returns download URLs.',
    language: 'dart',
    code: `import 'dart:io';

import 'package:firebase_storage/firebase_storage.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:uuid/uuid.dart';

final storageServiceProvider = Provider<StorageService>((ref) {
  return StorageService(FirebaseStorage.instance);
});

class StorageService {
  StorageService(this._storage);
  final FirebaseStorage _storage;

  Future<String> uploadFruitImage(File imageFile) async {
    final fileId = const Uuid().v4();
    final ref = _storage.ref().child('products/\$fileId.jpg');

    final uploadTask = await ref.putFile(
      imageFile,
      SettableMetadata(contentType: 'image/jpeg'),
    );

    return uploadTask.ref.getDownloadURL();
  }

  Future<void> deleteByUrl(String imageUrl) async {
    if (!imageUrl.contains('firebasestorage')) return;
    await _storage.refFromURL(imageUrl).delete();
  }
}`,
  },
];
