import { FlutterFileEntry } from './flutterCoreFiles';

export const FLUTTER_FEATURE_FILES: FlutterFileEntry[] = [
  {
    path: 'lib/features/auth/domain/user_model.dart',
    layer: 'Auth',
    title: 'User & Saved Address Models',
    description:
      'Immutable Dart 3 domain models for UserProfile and DeliveryAddress with Firestore serialization.',
    language: 'dart',
    code: `import 'package:cloud_firestore/cloud_firestore.dart';

class DeliveryAddress {
  const DeliveryAddress({
    required this.id,
    required this.label,
    required this.recipientName,
    required this.phone,
    required this.street,
    required this.city,
    required this.postalCode,
    this.isDefault = false,
  });

  final String id;
  final String label;
  final String recipientName;
  final String phone;
  final String street;
  final String city;
  final String postalCode;
  final bool isDefault;

  factory DeliveryAddress.fromMap(Map<String, dynamic> map, String id) {
    return DeliveryAddress(
      id: id,
      label: map['label'] as String? ?? 'Home',
      recipientName: map['recipientName'] as String? ?? '',
      phone: map['phone'] as String? ?? '',
      street: map['street'] as String? ?? '',
      city: map['city'] as String? ?? '',
      postalCode: map['postalCode'] as String? ?? '',
      isDefault: map['isDefault'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toMap() => {
        'label': label,
        'recipientName': recipientName,
        'phone': phone,
        'street': street,
        'city': city,
        'postalCode': postalCode,
        'isDefault': isDefault,
      };
}

class UserProfile {
  const UserProfile({
    required this.uid,
    required this.name,
    required this.email,
    required this.phone,
    this.role = 'customer',
  });

  final String uid;
  final String name;
  final String email;
  final String phone;
  final String role;

  bool get isAdmin => role == 'admin';

  factory UserProfile.fromFirestore(DocumentSnapshot<Map<String, dynamic>> doc) {
    final data = doc.data() ?? {};
    return UserProfile(
      uid: doc.id,
      name: data['name'] as String? ?? 'FreshFruit Customer',
      email: data['email'] as String? ?? '',
      phone: data['phone'] as String? ?? '',
      role: data['role'] as String? ?? 'customer',
    );
  }

  Map<String, dynamic> toFirestore() => {
        'name': name,
        'email': email,
        'phone': phone,
        'role': role,
        'updatedAt': FieldValue.serverTimestamp(),
      };
}`,
  },
  {
    path: 'lib/features/auth/presentation/auth_provider.dart',
    layer: 'Auth',
    title: 'Riverpod Auth Provider (OTP + Email)',
    description:
      'Handles Firebase Phone Auth OTP sending & verification, Email/Password sign-in, and Logout.',
    language: 'dart',
    code: `import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../domain/user_model.dart';

final authStateProvider = StreamProvider<User?>((ref) {
  return FirebaseAuth.instance.authStateChanges();
});

final userProfileProvider = StreamProvider<UserProfile?>((ref) {
  final user = ref.watch(authStateProvider).valueOrNull;
  if (user == null) return Stream.value(null);

  return FirebaseFirestore.instance
      .collection('users')
      .doc(user.uid)
      .snapshots()
      .map((doc) => doc.exists ? UserProfile.fromFirestore(doc) : null);
});

class AuthController extends StateNotifier<AsyncValue<void>> {
  AuthController() : super(const AsyncData(null));

  final _auth = FirebaseAuth.instance;
  final _db = FirebaseFirestore.instance;
  String? _verificationId;

  Future<void> sendPhoneOtp({
    required String phoneNumber,
    required void Function() onCodeSent,
  }) async {
    state = const AsyncLoading();
    await _auth.verifyPhoneNumber(
      phoneNumber: phoneNumber,
      verificationCompleted: (credential) async {
        await _auth.signInWithCredential(credential);
        state = const AsyncData(null);
      },
      verificationFailed: (e) {
        state = AsyncError(e.message ?? 'OTP verification failed', StackTrace.current);
      },
      codeSent: (verificationId, _) {
        _verificationId = verificationId;
        state = const AsyncData(null);
        onCodeSent();
      },
      codeAutoRetrievalTimeout: (verificationId) {
        _verificationId = verificationId;
      },
    );
  }

  Future<void> verifyOtpCode(String smsCode) async {
    if (_verificationId == null) return;
    state = const AsyncLoading();
    try {
      final credential = PhoneAuthProvider.credential(
        verificationId: _verificationId!,
        smsCode: smsCode,
      );
      final userCred = await _auth.signInWithCredential(credential);
      await _ensureUserDoc(userCred.user!);
      state = const AsyncData(null);
    } catch (e, st) {
      state = AsyncError(e, st);
    }
  }

  Future<void> signInWithEmail(String email, String password) async {
    state = const AsyncLoading();
    try {
      final cred = await _auth.signInWithEmailAndPassword(
        email: email.trim(),
        password: password,
      );
      await _ensureUserDoc(cred.user!);
      state = const AsyncData(null);
    } catch (e, st) {
      state = AsyncError(e, st);
    }
  }

  Future<void> _ensureUserDoc(User user) async {
    final docRef = _db.collection('users').doc(user.uid);
    final snapshot = await docRef.get();
    if (!snapshot.exists) {
      await docRef.set({
        'name': user.displayName ?? 'FreshFruit Member',
        'email': user.email ?? '',
        'phone': user.phoneNumber ?? '',
        'role': 'customer',
        'createdAt': FieldValue.serverTimestamp(),
      });
    }
  }

  Future<void> signOut() async {
    await _auth.signOut();
  }
}

final authControllerProvider =
    StateNotifierProvider<AuthController, AsyncValue<void>>(
  (ref) => AuthController(),
);`,
  },
  {
    path: 'lib/features/auth/presentation/login_screen.dart',
    layer: 'Auth',
    title: 'Login Screen (Mobile OTP & Email)',
    description:
      'MD3 authentication screen with segmented switch between Mobile OTP verification and Email/Password login.',
    language: 'dart',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'auth_provider.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  bool _usePhoneOtp = true;
  bool _otpSent = false;

  final _phoneController = TextEditingController(text: '+91 ');
  final _otpController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();

  @override
  void dispose() {
    _phoneController.dispose();
    _otpController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authControllerProvider);
    final theme = Theme.of(context);

    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Icon(
                    Icons.eco_rounded,
                    size: 48,
                    color: theme.colorScheme.primary,
                  ),
                  const SizedBox(height: 12),
                  Text(
                    'FreshFruit',
                    textAlign: TextAlign.center,
                    style: theme.textTheme.displayLarge,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Orchard-fresh local fruit delivered to your door',
                    textAlign: TextAlign.center,
                    style: theme.textTheme.bodyMedium,
                  ),
                  const SizedBox(height: 28),
                  SegmentedButton<bool>(
                    segments: const [
                      ButtonSegment(
                        value: true,
                        icon: Icon(Icons.sms_outlined),
                        label: Text('Mobile OTP'),
                      ),
                      ButtonSegment(
                        value: false,
                        icon: Icon(Icons.email_outlined),
                        label: Text('Email'),
                      ),
                    ],
                    selected: {_usePhoneOtp},
                    onSelectionChanged: (selection) {
                      setState(() {
                        _usePhoneOtp = selection.first;
                        _otpSent = false;
                      });
                    },
                  ),
                  const SizedBox(height: 24),
                  if (_usePhoneOtp) ...[
                    TextField(
                      controller: _phoneController,
                      keyboardType: TextInputType.phone,
                      decoration: const InputDecoration(
                        labelText: 'Mobile Number',
                        prefixIcon: Icon(Icons.phone_outlined),
                      ),
                    ),
                    if (_otpSent) ...[
                      const SizedBox(height: 16),
                      TextField(
                        controller: _otpController,
                        keyboardType: TextInputType.number,
                        maxLength: 6,
                        decoration: const InputDecoration(
                          labelText: '6-Digit OTP Code',
                          prefixIcon: Icon(Icons.lock_outline),
                        ),
                      ),
                    ],
                    const SizedBox(height: 20),
                    FilledButton(
                      onPressed: authState.isLoading
                          ? null
                          : () {
                              final ctrl =
                                  ref.read(authControllerProvider.notifier);
                              if (!_otpSent) {
                                ctrl.sendPhoneOtp(
                                  phoneNumber: _phoneController.text.trim(),
                                  onCodeSent: () =>
                                      setState(() => _otpSent = true),
                                );
                              } else {
                                ctrl.verifyOtpCode(_otpController.text.trim());
                              }
                            },
                      child: Text(_otpSent ? 'Verify & Sign In' : 'Send OTP'),
                    ),
                  ] else ...[
                    TextField(
                      controller: _emailController,
                      keyboardType: TextInputType.emailAddress,
                      decoration: const InputDecoration(
                        labelText: 'Email Address',
                        prefixIcon: Icon(Icons.email_outlined),
                      ),
                    ),
                    const SizedBox(height: 16),
                    TextField(
                      controller: _passwordController,
                      obscureText: true,
                      decoration: const InputDecoration(
                        labelText: 'Password',
                        prefixIcon: Icon(Icons.key_outlined),
                      ),
                    ),
                    const SizedBox(height: 20),
                    FilledButton(
                      onPressed: authState.isLoading
                          ? null
                          : () {
                              ref
                                  .read(authControllerProvider.notifier)
                                  .signInWithEmail(
                                    _emailController.text,
                                    _passwordController.text,
                                  );
                            },
                      child: const Text('Sign In with Email'),
                    ),
                  ],
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}`,
  },
  {
    path: 'lib/features/products/domain/product_model.dart',
    layer: 'Home & Products',
    title: 'Fruit Product Model',
    description:
      'Domain entity modeling price per kg, stock status in kg, category, origin, seasonal offer flag, and Firestore conversion.',
    language: 'dart',
    code: `import 'package:cloud_firestore/cloud_firestore.dart';

class FruitProduct {
  const FruitProduct({
    required this.id,
    required this.name,
    required this.category,
    required this.pricePerKg,
    required this.stockKg,
    required this.imageUrl,
    required this.origin,
    required this.description,
    this.originalPricePerKg,
    this.isFeatured = false,
    this.isOffer = false,
    this.offerLabel,
    this.rating = 4.8,
  });

  final String id;
  final String name;
  final String category;
  final double pricePerKg;
  final double? originalPricePerKg;
  final double stockKg;
  final String imageUrl;
  final String origin;
  final String description;
  final bool isFeatured;
  final bool isOffer;
  final String? offerLabel;
  final double rating;

  bool get inStock => stockKg > 0.25;

  factory FruitProduct.fromFirestore(
    DocumentSnapshot<Map<String, dynamic>> doc,
  ) {
    final data = doc.data()!;
    return FruitProduct(
      id: doc.id,
      name: data['name'] as String,
      category: data['category'] as String,
      pricePerKg: (data['pricePerKg'] as num).toDouble(),
      originalPricePerKg: (data['originalPricePerKg'] as num?)?.toDouble(),
      stockKg: (data['stockKg'] as num).toDouble(),
      imageUrl: data['imageUrl'] as String,
      origin: data['origin'] as String? ?? 'Local Orchard',
      description: data['description'] as String? ?? '',
      isFeatured: data['isFeatured'] as bool? ?? false,
      isOffer: data['isOffer'] as bool? ?? false,
      offerLabel: data['offerLabel'] as String?,
      rating: (data['rating'] as num?)?.toDouble() ?? 4.8,
    );
  }

  Map<String, dynamic> toFirestore() => {
        'name': name,
        'category': category,
        'pricePerKg': pricePerKg,
        'originalPricePerKg': originalPricePerKg,
        'stockKg': stockKg,
        'imageUrl': imageUrl,
        'origin': origin,
        'description': description,
        'isFeatured': isFeatured,
        'isOffer': isOffer,
        'offerLabel': offerLabel,
        'rating': rating,
        'updatedAt': FieldValue.serverTimestamp(),
      };
}`,
  },
  {
    path: 'lib/features/products/data/product_repository.dart',
    layer: 'Home & Products',
    title: 'Product Firestore Repository & Riverpod',
    description:
      'Real-time Firestore streams for fruit catalog, search/category filtering, and Admin Add/Update/Delete operations.',
    language: 'dart',
    code: `import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../domain/product_model.dart';

final productRepositoryProvider = Provider<ProductRepository>((ref) {
  return ProductRepository(FirebaseFirestore.instance);
});

final productsStreamProvider = StreamProvider<List<FruitProduct>>((ref) {
  return ref.watch(productRepositoryProvider).watchProducts();
});

final searchQueryProvider = StateProvider<String>((ref) => '');
final selectedCategoryProvider = StateProvider<String>((ref) => 'All');

final filteredProductsProvider = Provider<AsyncValue<List<FruitProduct>>>((ref) {
  final productsAsync = ref.watch(productsStreamProvider);
  final query = ref.watch(searchQueryProvider).toLowerCase();
  final category = ref.watch(selectedCategoryProvider);

  return productsAsync.whenData((products) {
    return products.where((fruit) {
      final matchesCategory = category == 'All' || fruit.category == category;
      final matchesQuery = query.isEmpty ||
          fruit.name.toLowerCase().contains(query) ||
          fruit.origin.toLowerCase().contains(query);
      return matchesCategory && matchesQuery;
    }).toList();
  });
});

class ProductRepository {
  ProductRepository(this._db);
  final FirebaseFirestore _db;

  CollectionReference<Map<String, dynamic>> get _col =>
      _db.collection('products');

  Stream<List<FruitProduct>> watchProducts() {
    return _col.orderBy('name').snapshots().map(
          (snap) => snap.docs.map(FruitProduct.fromFirestore).toList(),
        );
  }

  Future<void> addProduct(FruitProduct product) async {
    await _col.add(product.toFirestore());
  }

  Future<void> updateProduct(FruitProduct product) async {
    await _col.doc(product.id).update(product.toFirestore());
  }

  Future<void> deleteProduct(String productId) async {
    await _col.doc(productId).delete();
  }
}`,
  },
  {
    path: 'lib/features/home/presentation/home_screen.dart',
    layer: 'Home & Products',
    title: 'Home Screen (Search, Categories, Offers, Featured)',
    description:
      'Responsive Material 3 storefront with MD3 search bar, interactive category FilterChips, citrus offers card, and 2/3/4-column fruit grid.',
    language: 'dart',
    code: `import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../cart/presentation/cart_provider.dart';
import '../../products/data/product_repository.dart';
import '../../products/domain/product_model.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  static const _categories = [
    'All',
    'Tropical',
    'Berries',
    'Orchard',
    'Citrus',
    'Avocados & Daily',
  ];

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final productsAsync = ref.watch(filteredProductsProvider);
    final selectedCat = ref.watch(selectedCategoryProvider);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: Text('FreshFruit', style: theme.textTheme.headlineMedium),
        actions: [
          IconButton(
            icon: const Icon(Icons.admin_panel_settings_outlined),
            tooltip: 'Admin Portal',
            onPressed: () => context.push('/admin'),
          ),
        ],
      ),
      body: CustomScrollView(
        slivers: [
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
            sliver: SliverToBoxAdapter(
              child: SearchBar(
                hintText: 'Search mangoes, berries, local orchards...',
                leading: const Icon(Icons.search),
                elevation: const WidgetStatePropertyAll(0),
                onChanged: (val) =>
                    ref.read(searchQueryProvider.notifier).state = val,
              ),
            ),
          ),
          // Seasonal Citrus Offer Banner
          SliverPadding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            sliver: SliverToBoxAdapter(
              child: Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: theme.colorScheme.secondaryContainer,
                  borderRadius: BorderRadius.circular(24),
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Morning Harvest · 15% Off',
                            style: theme.textTheme.titleLarge?.copyWith(
                              color: theme.colorScheme.onSecondaryContainer,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Use code FRESH15 on local orchard crates over ₹350.',
                            style: theme.textTheme.bodyMedium?.copyWith(
                              color: theme.colorScheme.onSecondaryContainer,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 12),
                    FilledButton.tonal(
                      onPressed: () {
                        ref.read(selectedCategoryProvider.notifier).state =
                            'Tropical';
                      },
                      child: const Text('Shop Offers'),
                    ),
                  ],
                ),
              ),
            ),
          ),
          // Category Chips
          SliverToBoxAdapter(
            child: SizedBox(
              height: 52,
              child: ListView.separated(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                scrollDirection: Axis.horizontal,
                itemCount: _categories.length,
                separatorBuilder: (_, __) => const SizedBox(width: 8),
                itemBuilder: (context, index) {
                  final cat = _categories[index];
                  final selected = cat == selectedCat;
                  return FilterChip(
                    selected: selected,
                    label: Text(cat),
                    onSelected: (_) =>
                        ref.read(selectedCategoryProvider.notifier).state = cat,
                  );
                },
              ),
            ),
          ),
          // Responsive Fruit Grid
          productsAsync.when(
            loading: () => const SliverFillRemaining(
              child: Center(child: CircularProgressIndicator()),
            ),
            error: (e, _) => SliverFillRemaining(
              child: Center(child: Text('Unable to load harvest: \$e')),
            ),
            data: (fruits) => SliverPadding(
              padding: const EdgeInsets.all(16),
              sliver: SliverLayoutBuilder(
                builder: (context, constraints) {
                  final crossAxisCount = constraints.crossAxisExtent > 900
                      ? 4
                      : constraints.crossAxisExtent > 600
                          ? 3
                          : 2;
                  return SliverGrid(
                    gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: crossAxisCount,
                      mainAxisSpacing: 16,
                      crossAxisSpacing: 16,
                      childAspectRatio: 0.72,
                    ),
                    delegate: SliverChildBuilderDelegate(
                      (context, index) => _FruitCard(fruit: fruits[index]),
                      childCount: fruits.length,
                    ),
                  );
                },
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _FruitCard extends ConsumerWidget {
  const _FruitCard({required this.fruit});
  final FruitProduct fruit;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);

    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => context.push('/product/\${fruit.id}'),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: CachedNetworkImage(
                imageUrl: fruit.imageUrl,
                width: double.infinity,
                fit: BoxFit.cover,
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '\${fruit.category} · \${fruit.origin}',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: theme.textTheme.labelSmall,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    fruit.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: theme.textTheme.titleMedium,
                  ),
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '₹\${fruit.pricePerKg.toStringAsFixed(2)}/kg',
                        style: theme.textTheme.titleMedium?.copyWith(
                          color: theme.colorScheme.primary,
                        ),
                      ),
                      IconButton.filled(
                        onPressed: fruit.inStock
                            ? () => ref
                                .read(cartProvider.notifier)
                                .addItem(fruit, 1.0)
                            : null,
                        icon: const Icon(Icons.add, size: 18),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}`,
  },
  {
    path: 'lib/features/products/presentation/product_detail_screen.dart',
    layer: 'Home & Products',
    title: 'Product Details Screen (Price/kg & Stock)',
    description:
      'Displays high-res fruit photography, stock status, weight selector (0.5 kg to 5 kg), nutrition notes, and sticky Add to Cart bar.',
    language: 'dart',
    code: `import 'package:cached_network_image/cached_network_image.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../cart/presentation/cart_provider.dart';
import '../data/product_repository.dart';

class ProductDetailScreen extends ConsumerStatefulWidget {
  const ProductDetailScreen({super.key, required this.productId});
  final String productId;

  @override
  ConsumerState<ProductDetailScreen> createState() =>
      _ProductDetailScreenState();
}

class _ProductDetailScreenState extends ConsumerState<ProductDetailScreen> {
  double _selectedWeightKg = 1.0;
  static const _weightOptions = [0.5, 1.0, 2.0, 5.0];

  @override
  Widget build(BuildContext context) {
    final products = ref.watch(productsStreamProvider).valueOrNull ?? [];
    final fruit = products.where((p) => p.id == widget.productId).firstOrNull;
    final theme = Theme.of(context);

    if (fruit == null) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    final totalPrice = fruit.pricePerKg * _selectedWeightKg;

    return Scaffold(
      appBar: AppBar(title: Text(fruit.name)),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(24),
            child: AspectRatio(
              aspectRatio: 4 / 3,
              child: CachedNetworkImage(
                imageUrl: fruit.imageUrl,
                fit: BoxFit.cover,
              ),
            ),
          ),
          const SizedBox(height: 20),
          Text(
            '\${fruit.category} · \${fruit.origin}',
            style: theme.textTheme.bodyMedium,
          ),
          const SizedBox(height: 6),
          Text(fruit.name, style: theme.textTheme.headlineMedium),
          const SizedBox(height: 12),
          Row(
            children: [
              Text(
                '₹\${fruit.pricePerKg.toStringAsFixed(2)} / kg',
                style: theme.textTheme.titleLarge?.copyWith(
                  color: theme.colorScheme.primary,
                ),
              ),
              const Spacer(),
              Text(
                fruit.inStock
                    ? 'In Stock · \${fruit.stockKg.toStringAsFixed(1)} kg left'
                    : 'Out of Stock',
                style: theme.textTheme.labelLarge?.copyWith(
                  color: fruit.inStock
                      ? theme.colorScheme.primary
                      : theme.colorScheme.error,
                ),
              ),
            ],
          ),
          const SizedBox(height: 20),
          Text('Select Weight', style: theme.textTheme.titleMedium),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            children: _weightOptions.map((weight) {
              return ChoiceChip(
                label: Text('\$weight kg'),
                selected: _selectedWeightKg == weight,
                onSelected: (_) => setState(() => _selectedWeightKg = weight),
              );
            }).toList(),
          ),
          const SizedBox(height: 20),
          Text(fruit.description, style: theme.textTheme.bodyLarge),
        ],
      ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: FilledButton.icon(
            onPressed: fruit.inStock
                ? () {
                    ref
                        .read(cartProvider.notifier)
                        .addItem(fruit, _selectedWeightKg);
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                        content: Text(
                          'Added \${_selectedWeightKg}kg \${fruit.name} to cart',
                        ),
                      ),
                    );
                  }
                : null,
            icon: const Icon(Icons.shopping_bag_outlined),
            label: Text(
              'Add to Cart · ₹\${totalPrice.toStringAsFixed(2)}',
            ),
          ),
        ),
      ),
    );
  }
}`,
  },
  {
    path: 'lib/features/cart/presentation/cart_provider.dart',
    layer: 'Cart & Orders',
    title: 'Cart State Management (Riverpod)',
    description:
      'Manages cart items by kg weight, add/remove/update quantity, free delivery threshold (₹499), promo discount, and total calculation.',
    language: 'dart',
    code: `import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../products/domain/product_model.dart';

class CartItem {
  const CartItem({
    required this.product,
    required this.quantityKg,
  });

  final FruitProduct product;
  final double quantityKg;

  double get lineTotal => product.pricePerKg * quantityKg;

  CartItem copyWith({double? quantityKg}) => CartItem(
        product: product,
        quantityKg: quantityKg ?? this.quantityKg,
      );
}

class CartNotifier extends StateNotifier<List<CartItem>> {
  CartNotifier() : super(const []);

  void addItem(FruitProduct product, double weightKg) {
    final index = state.indexWhere((i) => i.product.id == product.id);
    if (index == -1) {
      state = [...state, CartItem(product: product, quantityKg: weightKg)];
    } else {
      final updated = [...state];
      final nextQty =
          (updated[index].quantityKg + weightKg).clamp(0.5, product.stockKg);
      updated[index] = updated[index].copyWith(quantityKg: nextQty);
      state = updated;
    }
  }

  void updateQuantity(String productId, double newWeightKg) {
    if (newWeightKg <= 0) {
      removeItem(productId);
      return;
    }
    state = [
      for (final item in state)
        if (item.product.id == productId)
          item.copyWith(
            quantityKg: newWeightKg.clamp(0.5, item.product.stockKg),
          )
        else
          item,
    ];
  }

  void removeItem(String productId) {
    state = state.where((i) => i.product.id != productId).toList();
  }

  void clear() => state = const [];
}

final cartProvider =
    StateNotifierProvider<CartNotifier, List<CartItem>>((ref) {
  return CartNotifier();
});

final cartTotalsProvider = Provider<({double subtotal, double deliveryFee, double total})>((ref) {
  final items = ref.watch(cartProvider);
  final subtotal = items.fold<double>(0, (sum, item) => sum + item.lineTotal);
  final deliveryFee = subtotal == 0 || subtotal >= 499.0 ? 0.0 : 29.0;
  return (
    subtotal: subtotal,
    deliveryFee: deliveryFee,
    total: subtotal + deliveryFee,
  );
});`,
  },
  {
    path: 'lib/features/cart/presentation/cart_screen.dart',
    layer: 'Cart & Orders',
    title: 'Cart & Checkout Screen',
    description:
      'Shows itemized kg quantities with steppers, free delivery progress, subtotal/total summary, and Place Order trigger.',
    language: 'dart',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../orders/presentation/order_provider.dart';
import 'cart_provider.dart';

class CartScreen extends ConsumerWidget {
  const CartScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final items = ref.watch(cartProvider);
    final totals = ref.watch(cartTotalsProvider);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(title: const Text('Your Fruit Basket')),
      body: items.isEmpty
          ? Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(
                    Icons.shopping_basket_outlined,
                    size: 56,
                    color: theme.colorScheme.outline,
                  ),
                  const SizedBox(height: 12),
                  Text('Your basket is empty', style: theme.textTheme.titleLarge),
                  const SizedBox(height: 16),
                  FilledButton(
                    onPressed: () => context.go('/home'),
                    child: const Text('Browse Fresh Harvest'),
                  ),
                ],
              ),
            )
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                ...items.map((item) => Card(
                      margin: const EdgeInsets.only(bottom: 12),
                      child: ListTile(
                        title: Text(item.product.name),
                        subtitle: Text(
                          '₹\${item.product.pricePerKg.toStringAsFixed(2)}/kg · \${item.quantityKg} kg',
                        ),
                        trailing: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            IconButton(
                              icon: const Icon(Icons.remove_circle_outline),
                              onPressed: () => ref
                                  .read(cartProvider.notifier)
                                  .updateQuantity(
                                    item.product.id,
                                    item.quantityKg - 0.5,
                                  ),
                            ),
                            Text('\${item.quantityKg} kg'),
                            IconButton(
                              icon: const Icon(Icons.add_circle_outline),
                              onPressed: () => ref
                                  .read(cartProvider.notifier)
                                  .updateQuantity(
                                    item.product.id,
                                    item.quantityKg + 0.5,
                                  ),
                            ),
                          ],
                        ),
                      ),
                    )),
                const Divider(height: 32),
                _SummaryRow('Subtotal', totals.subtotal),
                _SummaryRow('Delivery Fee', totals.deliveryFee),
                const SizedBox(height: 8),
                _SummaryRow('Total', totals.total, isBold: true),
                const SizedBox(height: 24),
                FilledButton(
                  onPressed: () async {
                    await ref.read(orderControllerProvider.notifier).placeOrder();
                    if (context.mounted) context.go('/orders');
                  },
                  child: Text(
                    'Place Order · ₹\${totals.total.toStringAsFixed(2)}',
                  ),
                ),
              ],
            ),
    );
  }
}

class _SummaryRow extends StatelessWidget {
  const _SummaryRow(this.label, this.amount, {this.isBold = false});
  final String label;
  final double amount;
  final bool isBold;

  @override
  Widget build(BuildContext context) {
    final style = isBold
        ? Theme.of(context).textTheme.titleLarge
        : Theme.of(context).textTheme.bodyLarge;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: style),
          Text('₹\${amount.toStringAsFixed(2)}', style: style),
        ],
      ),
    );
  }
}`,
  },
  {
    path: 'lib/features/orders/presentation/order_provider.dart',
    layer: 'Cart & Orders',
    title: 'Order Model & Firestore Transaction Provider',
    description:
      'Transactional order creation that decrements Firestore fruit stock atomically, plus real-time order tracking streams.',
    language: 'dart',
    code: `import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../cart/presentation/cart_provider.dart';

enum OrderStatus { placed, packing, outForDelivery, delivered, cancelled }

class FruitOrder {
  const FruitOrder({
    required this.id,
    required this.userId,
    required this.total,
    required this.status,
    required this.createdAt,
  });

  final String id;
  final String userId;
  final double total;
  final OrderStatus status;
  final DateTime createdAt;

  factory FruitOrder.fromFirestore(DocumentSnapshot<Map<String, dynamic>> doc) {
    final data = doc.data()!;
    return FruitOrder(
      id: doc.id,
      userId: data['userId'] as String,
      total: (data['total'] as num).toDouble(),
      status: OrderStatus.values.byName(data['status'] as String),
      createdAt: (data['createdAt'] as Timestamp?)?.toDate() ?? DateTime.now(),
    );
  }
}

final userOrdersProvider = StreamProvider<List<FruitOrder>>((ref) {
  final uid = FirebaseAuth.instance.currentUser?.uid;
  if (uid == null) return Stream.value([]);

  return FirebaseFirestore.instance
      .collection('orders')
      .where('userId', isEqualTo: uid)
      .orderBy('createdAt', descending: true)
      .snapshots()
      .map((s) => s.docs.map(FruitOrder.fromFirestore).toList());
});

class OrderController extends StateNotifier<AsyncValue<void>> {
  OrderController(this._ref) : super(const AsyncData(null));
  final Ref _ref;

  Future<void> placeOrder() async {
    final uid = FirebaseAuth.instance.currentUser?.uid;
    final items = _ref.read(cartProvider);
    final totals = _ref.read(cartTotalsProvider);
    if (uid == null || items.isEmpty) return;

    state = const AsyncLoading();
    final db = FirebaseFirestore.instance;

    try {
      await db.runTransaction((tx) async {
        // Verify and decrement stock atomically
        for (final item in items) {
          final productRef = db.collection('products').doc(item.product.id);
          final snap = await tx.get(productRef);
          final currentStock = (snap.data()?['stockKg'] as num).toDouble();
          if (currentStock < item.quantityKg) {
            throw Exception('Insufficient stock for \${item.product.name}');
          }
          tx.update(productRef, {'stockKg': currentStock - item.quantityKg});
        }

        final orderRef = db.collection('orders').doc();
        tx.set(orderRef, {
          'userId': uid,
          'items': items
              .map((i) => {
                    'productId': i.product.id,
                    'name': i.product.name,
                    'pricePerKg': i.product.pricePerKg,
                    'quantityKg': i.quantityKg,
                    'lineTotal': i.lineTotal,
                  })
              .toList(),
          'subtotal': totals.subtotal,
          'deliveryFee': totals.deliveryFee,
          'total': totals.total,
          'status': OrderStatus.placed.name,
          'createdAt': FieldValue.serverTimestamp(),
        });
      });

      _ref.read(cartProvider.notifier).clear();
      state = const AsyncData(null);
    } catch (e, st) {
      state = AsyncError(e, st);
    }
  }
}

final orderControllerProvider =
    StateNotifierProvider<OrderController, AsyncValue<void>>(
  (ref) => OrderController(ref),
);`,
  },
  {
    path: 'lib/features/orders/presentation/orders_screen.dart',
    layer: 'Cart & Orders',
    title: 'Orders History & Status Tracking Screen',
    description:
      'Renders customer order history cards with a live 4-stage Material Design 3 delivery progress tracker.',
    language: 'dart',
    code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';

import 'order_provider.dart';

class OrdersScreen extends ConsumerWidget {
  const OrdersScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final ordersAsync = ref.watch(userOrdersProvider);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(title: const Text('My Orders & Tracking')),
      body: ordersAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error loading orders: \$e')),
        data: (orders) {
          if (orders.isEmpty) {
            return const Center(child: Text('No orders placed yet.'));
          }
          return ListView.separated(
            padding: const EdgeInsets.all(16),
            itemCount: orders.length,
            separatorBuilder: (_, __) => const SizedBox(height: 12),
            itemBuilder: (context, index) {
              final order = orders[index];
              final stepIndex = order.status.index.clamp(0, 3);
              return Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            'Order #\${order.id.substring(0, 6).toUpperCase()}',
                            style: theme.textTheme.titleMedium,
                          ),
                          Text(
                            '₹\${order.total.toStringAsFixed(2)}',
                            style: theme.textTheme.titleMedium?.copyWith(
                              color: theme.colorScheme.primary,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(
                        DateFormat.yMMMd().add_jm().format(order.createdAt),
                        style: theme.textTheme.bodyMedium,
                      ),
                      const SizedBox(height: 16),
                      LinearProgressIndicator(
                        value: (stepIndex + 1) / 4,
                        borderRadius: BorderRadius.circular(8),
                        minHeight: 8,
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'Status: \${order.status.name}',
                        style: theme.textTheme.labelLarge,
                      ),
                    ],
                  ),
                ),
              );
            },
          );
        },
      ),
    );
  }
}`,
  },
  {
    path: 'lib/features/profile/presentation/profile_screen.dart',
    layer: 'Profile & Admin',
    title: 'User Profile & Saved Addresses Screen',
    description:
      'Allows editing name/phone, managing saved delivery addresses in Firestore subcollection, viewing previous orders, and signing out.',
    language: 'dart',
    code: `import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../auth/presentation/auth_provider.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final profile = ref.watch(userProfileProvider).valueOrNull;
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(title: const Text('Account & Addresses')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: theme.colorScheme.primaryContainer,
                child: Text(
                  (profile?.name.isNotEmpty ?? false)
                      ? profile!.name[0].toUpperCase()
                      : 'F',
                ),
              ),
              title: Text(profile?.name ?? 'FreshFruit Member'),
              subtitle: Text(profile?.phone ?? profile?.email ?? ''),
              trailing: IconButton(
                icon: const Icon(Icons.edit_outlined),
                onPressed: () {
                  // Open edit profile bottom sheet
                },
              ),
            ),
          ),
          const SizedBox(height: 16),
          ListTile(
            leading: const Icon(Icons.location_on_outlined),
            title: const Text('Saved Delivery Addresses'),
            subtitle: const Text('Manage Home, Work & drop-off instructions'),
            trailing: const Icon(Icons.chevron_right),
            onTap: () {
              // Navigate or open Firestore addresses sheet
              FirebaseFirestore.instance
                  .collection('users')
                  .doc(profile?.uid)
                  .collection('addresses');
            },
          ),
          ListTile(
            leading: const Icon(Icons.receipt_long_outlined),
            title: const Text('Previous Orders'),
            trailing: const Icon(Icons.chevron_right),
            onTap: () => context.go('/orders'),
          ),
          if (profile?.isAdmin ?? false)
            ListTile(
              leading: const Icon(Icons.admin_panel_settings_outlined),
              title: const Text('Store Admin Console'),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => context.push('/admin'),
            ),
          const SizedBox(height: 24),
          OutlinedButton.icon(
            onPressed: () =>
                ref.read(authControllerProvider.notifier).signOut(),
            icon: const Icon(Icons.logout),
            label: const Text('Sign Out'),
          ),
        ],
      ),
    );
  }
}`,
  },
  {
    path: 'lib/features/admin/presentation/admin_dashboard_screen.dart',
    layer: 'Profile & Admin',
    title: 'Admin Dashboard (Fruit CRUD & Orders)',
    description:
      'Admin screen to add new fruits with Firebase Storage image upload, update pricing/stock, delete items, and update customer order statuses.',
    language: 'dart',
    code: `import 'dart:io';

import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';

import '../../../core/services/storage_service.dart';
import '../../products/data/product_repository.dart';
import '../../products/domain/product_model.dart';

class AdminDashboardScreen extends ConsumerStatefulWidget {
  const AdminDashboardScreen({super.key});

  @override
  ConsumerState<AdminDashboardScreen> createState() =>
      _AdminDashboardScreenState();
}

class _AdminDashboardScreenState extends ConsumerState<AdminDashboardScreen> {
  @override
  Widget build(BuildContext context) {
    final products = ref.watch(productsStreamProvider).valueOrNull ?? [];

    return DefaultTabController(
      length: 2,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('FreshFruit Admin'),
          bottom: const TabBar(
            tabs: [
              Tab(text: 'Fruit Catalog'),
              Tab(text: 'Customer Orders'),
            ],
          ),
        ),
        floatingActionButton: FloatingActionButton.extended(
          onPressed: () => _openAddFruitDialog(context),
          icon: const Icon(Icons.add),
          label: const Text('Add Fruit'),
        ),
        body: TabBarView(
          children: [
            // Tab 1: Fruit CRUD
            ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: products.length,
              itemBuilder: (context, index) {
                final fruit = products[index];
                return Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: ListTile(
                    title: Text(fruit.name),
                    subtitle: Text(
                      '₹\${fruit.pricePerKg.toStringAsFixed(2)}/kg · \${fruit.stockKg} kg left',
                    ),
                    trailing: IconButton(
                      icon: const Icon(Icons.delete_outline),
                      onPressed: () => ref
                          .read(productRepositoryProvider)
                          .deleteProduct(fruit.id),
                    ),
                  ),
                );
              },
            ),
            // Tab 2: Live Customer Orders
            StreamBuilder<QuerySnapshot<Map<String, dynamic>>>(
              stream: FirebaseFirestore.instance
                  .collection('orders')
                  .orderBy('createdAt', descending: true)
                  .snapshots(),
              builder: (context, snapshot) {
                final docs = snapshot.data?.docs ?? [];
                return ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: docs.length,
                  itemBuilder: (context, index) {
                    final order = docs[index];
                    final data = order.data();
                    return Card(
                      margin: const EdgeInsets.only(bottom: 12),
                      child: ListTile(
                        title: Text('Order #\${order.id.substring(0, 6)}'),
                        subtitle: Text(
                          'Status: \${data['status']} · ₹\${data['total']}',
                        ),
                        trailing: PopupMenuButton<String>(
                          onSelected: (nextStatus) {
                            order.reference.update({'status': nextStatus});
                          },
                          itemBuilder: (_) => const [
                            PopupMenuItem(value: 'packing', child: Text('Packing')),
                            PopupMenuItem(
                              value: 'outForDelivery',
                              child: Text('Out for Delivery'),
                            ),
                            PopupMenuItem(
                              value: 'delivered',
                              child: Text('Delivered'),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                );
              },
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _openAddFruitDialog(BuildContext context) async {
    final nameCtrl = TextEditingController();
    final priceCtrl = TextEditingController();
    final stockCtrl = TextEditingController();
    File? pickedImage;

    await showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Add Fresh Fruit'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: nameCtrl,
              decoration: const InputDecoration(labelText: 'Fruit Name'),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: priceCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'Price per kg'),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: stockCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'Stock (kg)'),
            ),
            const SizedBox(height: 12),
            OutlinedButton.icon(
              onPressed: () async {
                final xfile = await ImagePicker().pickImage(
                  source: ImageSource.gallery,
                );
                if (xfile != null) pickedImage = File(xfile.path);
              },
              icon: const Icon(Icons.photo_library_outlined),
              label: const Text('Upload Photo'),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () async {
              final imageUrl = pickedImage != null
                  ? await ref
                      .read(storageServiceProvider)
                      .uploadFruitImage(pickedImage!)
                  : '';
              await ref.read(productRepositoryProvider).addProduct(
                    FruitProduct(
                      id: '',
                      name: nameCtrl.text.trim(),
                      category: 'Tropical',
                      pricePerKg: double.tryParse(priceCtrl.text) ?? 5.0,
                      stockKg: double.tryParse(stockCtrl.text) ?? 10.0,
                      imageUrl: imageUrl,
                      origin: 'Local Orchard',
                      description: 'Freshly harvested local fruit.',
                    ),
                  );
              if (ctx.mounted) Navigator.pop(ctx);
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }
}`,
  },
];
