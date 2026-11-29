export interface AndroidFileEntry {
  path: string;
  layer:
    | 'Setup & Gradle'
    | 'Config & Models'
    | 'Repositories & Storage'
    | 'FCM & ViewModels'
    | 'Screen Integration & Rules';
  title: string;
  description: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'markdown' | 'rules';
  code: string;
}

export const ANDROID_FIREBASE_FILES: AndroidFileEntry[] = [
  {
    path: 'SETUP_GUIDE.md',
    layer: 'Setup & Gradle',
    title: 'Customer Auth & Firebase Setup Steps (Fresh Fruit Pro)',
    description:
      'Step-by-step instructions to link your existing Fresh Fruit Pro Android app to Firebase Phone OTP, Credential Manager Google Sign-In, and Firestore without altering XML layouts or UI.',
    language: 'markdown',
    code: `# Fresh Fruit Pro — Customer Authentication & Firebase Setup Guide

## 1. Firebase Console Configuration (Project: nomadic-mechanism-z7cdj)
1. Open **Firebase Console → Project Settings → Add App → Android**.
2. Enter your existing \`applicationId\` (e.g., \`com.freshfruit.pro\`).
3. Generate and register your Debug & Release **SHA-1** and **SHA-256** fingerprints (mandatory for **Phone SMS OTP** & **Credential Manager Google Sign-In**):
   \`\`\`bash
   ./gradlew signingReport
   \`\`\`
4. Download \`google-services.json\` and place it inside \`app/google-services.json\`.
5. Enable providers in **Firebase Console → Authentication → Sign-in method**:
   - **Phone** (for SMS OTP login & Play Integrity verification)
   - **Google** (copy the **Web client ID** for Credential Manager)
   - **Email/Password** (optional fallback)
6. Add your Web Client ID to \`app/src/main/res/values/strings.xml\`:
   \`\`\`xml
   <resources>
       <string name="default_web_client_id" translatable="false">851893437075-396l7dbfav31p45s749vr7r5eqcpc5u9.apps.googleusercontent.com</string>
   </resources>
   \`\`\`
7. Provisioned Cloud Firestore Database ID:
   \`ai-studio-freshfruit-8bc2a7f5-564d-4129-b16b-6b5cd0c7685c\`
8. Seed your first admin document in Firestore at \`/admins/{your_firebase_uid}\`:
   \`\`\`json
   {
     "uid": "<your_firebase_uid>",
     "email": "amankr970874@gmail.com",
     "active": true,
     "createdAt": "<serverTimestamp>"
   }
   \`\`\`

## 2. Composite Indexes Required for Efficient Queries
Create these indexes in **Firestore → Indexes**:
- \`orders\`: \`userId\` (ASC) + \`createdAt\` (DESC)
- \`products\`: \`category\` (ASC) + \`name\` (ASC)
- \`addresses\`: \`userId\` (ASC) + \`isDefault\` (DESC)
- \`reviews\`: \`productId\` (ASC) + \`createdAt\` (DESC)

## 3. Project Structure Added to Your Existing App
\`\`\`text
app/src/main/java/com/freshfruit/pro/
├── data/
│   ├── model/FreshFruitModels.kt
│   ├── remote/FirebaseModule.kt        (Named Firestore, Offline Cache, NetworkMonitor, AuthErrorMapper)
│   └── repository/
│       ├── AuthenticationRepository.kt (Phone OTP, Credential Manager Google Sign-In, ID Token, User Upsert)
│       ├── ProductRepository.kt
│       ├── CartOrderRepository.kt
│       └── UserAndStorageRepositories.kt
├── viewmodel/
│   ├── AuthViewModel.kt                (AuthUiState StateFlow, 60s Resend Timer, Session Restoration)
│   └── FreshFruitViewModels.kt
├── service/FreshFruitMessagingService.kt
└── integration/ExistingScreenBindings.kt
\`\`\`

## 4. Zero-UI-Change Guarantee
All repositories and ViewModels plug directly into your existing Activities and Fragments by observing \`StateFlow\` via \`repeatOnLifecycle(Lifecycle.State.STARTED)\`. Keep all existing XML layouts, colors, typography, and navigation untouched.`,
  },
  {
    path: 'gradle/build.gradle.kts',
    layer: 'Setup & Gradle',
    title: 'Project & App Gradle Dependencies (Firebase BoM + Credential Manager)',
    description:
      'Firebase BoM 33.7.0, Auth, Firestore, Storage, FCM, Android Credential Manager, Google Identity Services (googleid), ViewModel, and Coroutines.',
    language: 'gradle',
    code: `// --- Root build.gradle.kts ---
plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("com.google.gms.google-services") version "4.4.2" apply false
}

// --- app/build.gradle.kts ---
plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.gms.google-services")
}

dependencies {
    // Firebase Bill of Materials (manages all Firebase SDK versions safely)
    implementation(platform("com.google.firebase:firebase-bom:33.7.0"))
    implementation("com.google.firebase:firebase-auth-ktx")
    implementation("com.google.firebase:firebase-firestore-ktx")
    implementation("com.google.firebase:firebase-storage-ktx")
    implementation("com.google.firebase:firebase-messaging-ktx")

    // Android Credential Manager + Google Identity Services (One Tap Sign-In)
    implementation("androidx.credentials:credentials:1.3.0")
    implementation("androidx.credentials:credentials-play-services-auth:1.3.0")
    implementation("com.google.android.libraries.identity.googleid:googleid:1.1.1")

    // MVVM + Lifecycle + StateFlow + Coroutines
    implementation("androidx.lifecycle:lifecycle-viewmodel-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.fragment:fragment-ktx:1.8.5")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-play-services:1.9.0")
}`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    layer: 'Setup & Gradle',
    title: 'AndroidManifest Permissions, Google Play Metadata & FCM',
    description:
      'Adds INTERNET, ACCESS_NETWORK_STATE, POST_NOTIFICATIONS, Google Play Services version metadata, and Web Client ID config without modifying existing UI activities.',
    language: 'xml',
    code: `<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <!-- Required on Android 13+ (API 33+) for Push Notifications -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application
        android:name=".FreshFruitApplication"
        android:allowBackup="true"
        android:supportsRtl="true">

        <!-- Google Play Services & Credential Manager Google Sign-In Configuration -->
        <meta-data
            android:name="com.google.android.gms.version"
            android:value="@integer/google_play_services_version" />

        <meta-data
            android:name="com.freshfruit.pro.WEB_CLIENT_ID"
            android:value="@string/default_web_client_id" />

        <!-- Keep ALL existing <activity> declarations, themes, and intent-filters 100% unchanged -->

        <!-- Firebase Cloud Messaging Service -->
        <service
            android:name=".service.FreshFruitMessagingService"
            android:exported="false">
            <intent-filter>
                <action android:name="com.google.firebase.MESSAGING_EVENT" />
            </intent-filter>
        </service>

        <!-- Default notification channel for FCM background messages -->
        <meta-data
            android:name="com.google.firebase.messaging.default_notification_channel_id"
            android:value="freshfruit_orders_channel" />

    </application>
</manifest>`,
  },
  {
    path: 'app/src/main/java/com/freshfruit/pro/data/remote/FirebaseModule.kt',
    layer: 'Config & Models',
    title: 'Firebase Config, Named Firestore, NetworkMonitor & ErrorMapper',
    description:
      'Configures named Firestore (ai-studio-freshfruit-8bc2a7f5-564d-4129-b16b-6b5cd0c7685c), 100 MB offline disk cache, live ConnectivityManager monitor, and FirebaseAuth error mapping.',
    language: 'kotlin',
    code: `package com.freshfruit.pro.data.remote

import android.app.Application
import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import com.google.firebase.FirebaseApp
import com.google.firebase.FirebaseNetworkException
import com.google.firebase.FirebaseTooManyRequestsException
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseAuthInvalidCredentialsException
import com.google.firebase.auth.FirebaseAuthInvalidUserException
import com.google.firebase.auth.FirebaseAuthMissingActivityForRecaptchaException
import com.google.firebase.auth.FirebaseAuthUserCollisionException
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.firestoreSettings
import com.google.firebase.firestore.persistentCacheSettings
import com.google.firebase.messaging.FirebaseMessaging
import com.google.firebase.storage.FirebaseStorage
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class FreshFruitApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        FirebaseApp.initializeApp(this)
        FirebaseModule.configureFirestoreOfflineCache()
        NetworkMonitor.init(this)
    }
}

object FirebaseModule {
    const val FIRESTORE_DATABASE_ID = "ai-studio-freshfruit-8bc2a7f5-564d-4129-b16b-6b5cd0c7685c"
    const val DEFAULT_WEB_CLIENT_ID =
        "851893437075-396l7dbfav31p45s749vr7r5eqcpc5u9.apps.googleusercontent.com"

    val auth: FirebaseAuth by lazy { FirebaseAuth.getInstance() }
    val firestore: FirebaseFirestore by lazy {
        FirebaseFirestore.getInstance(FIRESTORE_DATABASE_ID)
    }
    val storage: FirebaseStorage by lazy { FirebaseStorage.getInstance() }
    val messaging: FirebaseMessaging by lazy { FirebaseMessaging.getInstance() }

    fun configureFirestoreOfflineCache() {
        val settings = firestoreSettings {
            setLocalCacheSettings(
                persistentCacheSettings {
                    // 100 MB offline disk cache for catalog & user profile persistence
                    setSizeBytes(100L * 1024L * 1024L)
                }
            )
        }
        firestore.firestoreSettings = settings
    }
}

object NetworkMonitor {
    private val _isOnline = MutableStateFlow(true)
    val isOnline: StateFlow<Boolean> = _isOnline.asStateFlow()

    fun init(context: Context) {
        val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        _isOnline.value = checkCurrentConnectivity(cm)

        val request = NetworkRequest.Builder()
            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            .build()

        cm.registerNetworkCallback(request, object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                _isOnline.value = true
            }

            override fun onLost(network: Network) {
                _isOnline.value = checkCurrentConnectivity(cm)
            }
        })
    }

    private fun checkCurrentConnectivity(cm: ConnectivityManager): Boolean {
        val network = cm.activeNetwork ?: return false
        val caps = cm.getNetworkCapabilities(network) ?: return false
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }
}

object AuthErrorMapper {
    fun toUserMessage(error: Throwable): String = when (error) {
        is FirebaseNetworkException ->
            "No internet connection. Please check your network and try again."
        is FirebaseTooManyRequestsException ->
            "Too many verification attempts. Please wait a few minutes before retrying."
        is FirebaseAuthInvalidCredentialsException -> when (error.errorCode) {
            "ERROR_INVALID_VERIFICATION_CODE" -> "Invalid OTP code. Please check the 6-digit SMS code."
            "ERROR_SESSION_EXPIRED" -> "OTP expired. Tap Resend OTP to receive a new code."
            "ERROR_INVALID_PHONE_NUMBER" -> "Enter a valid mobile number with country code (e.g., +919820451230)."
            else -> "Invalid login credentials. Please double-check and try again."
        }
        is FirebaseAuthUserCollisionException ->
            "An account already exists with this email or phone number using another sign-in method."
        is FirebaseAuthInvalidUserException ->
            "This user account is disabled or no longer exists."
        is FirebaseAuthMissingActivityForRecaptchaException ->
            "Verification requires an active screen context. Please retry from the login screen."
        else -> error.localizedMessage ?: "Authentication failed. Please try again."
    }
}

sealed interface Resource<out T> {
    data object Idle : Resource<Nothing>
    data object Loading : Resource<Nothing>
    data class Success<T>(val data: T) : Resource<T>
    data class Error(val message: String, val cause: Throwable? = null) : Resource<Nothing>
}

object FirestoreCollections {
    const val USERS = "users"
    const val PRODUCTS = "products"
    const val CATEGORIES = "categories"
    const val CART = "cart"
    const val CART_ITEMS = "items"
    const val ORDERS = "orders"
    const val ADDRESSES = "addresses"
    const val REVIEWS = "reviews"
    const val BANNERS = "banners"
    const val ADMINS = "admins"
}`,
  },
  {
    path: 'app/src/main/java/com/freshfruit/pro/data/model/FreshFruitModels.kt',
    layer: 'Config & Models',
    title: 'Firestore Model Classes (Exact User Schema + All 9 Collections)',
    description:
      'UserModel matching { uid, name, email, phoneNumber, photoUrl, provider, createdAt, lastLogin } plus GoogleUserProfile and all commerce models.',
    language: 'kotlin',
    code: `package com.freshfruit.pro.data.model

import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.ServerTimestamp

data class UserModel(
    @DocumentId val uid: String = "",
    val name: String = "",
    val email: String = "",
    val phoneNumber: String = "",
    val photoUrl: String = "",
    val provider: String = "phone", // "phone" | "google" | "password"
    val fcmToken: String = "",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val lastLogin: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

data class GoogleUserProfile(
    val uid: String,
    val name: String,
    val email: String,
    val photoUrl: String
)

data class AdminModel(
    @DocumentId val uid: String = "",
    val email: String = "",
    val active: Boolean = true,
    @ServerTimestamp val createdAt: Timestamp? = null
)

data class CategoryModel(
    @DocumentId val id: String = "",
    val name: String = "",
    val imageUrl: String = "",
    val sortOrder: Int = 0,
    val active: Boolean = true
)

data class ProductModel(
    @DocumentId val id: String = "",
    val name: String = "",
    val category: String = "",
    val pricePerKg: Double = 0.0,
    val originalPricePerKg: Double? = null,
    val stockKg: Double = 0.0,
    val imageUrl: String = "",
    val origin: String = "",
    val harvestNote: String = "",
    val nutritionHighlight: String = "",
    val description: String = "",
    val isFeatured: Boolean = false,
    val isOffer: Boolean = false,
    val offerLabel: String? = null,
    val rating: Double = 4.8,
    val reviewCount: Int = 0,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

data class CartItemModel(
    @DocumentId val productId: String = "",
    val userId: String = "",
    val name: String = "",
    val imageUrl: String = "",
    val pricePerKg: Double = 0.0,
    val quantityKg: Double = 0.5,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

data class AddressModel(
    @DocumentId val id: String = "",
    val userId: String = "",
    val label: String = "Home",
    val recipientName: String = "",
    val phone: String = "",
    val street: String = "",
    val city: String = "",
    val postalCode: String = "",
    val isDefault: Boolean = false,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

data class OrderItemSnapshot(
    val productId: String = "",
    val name: String = "",
    val imageUrl: String = "",
    val pricePerKg: Double = 0.0,
    val quantityKg: Double = 0.0,
    val lineTotal: Double = 0.0
)

data class OrderModel(
    @DocumentId val id: String = "",
    val userId: String = "",
    val customerName: String = "",
    val customerPhone: String = "",
    val customerEmail: String = "",
    val address: Map<String, Any> = emptyMap(),
    val items: List<OrderItemSnapshot> = emptyList(),
    val subtotal: Double = 0.0,
    val deliveryFee: Double = 0.0,
    val discount: Double = 0.0,
    val total: Double = 0.0,
    val status: String = "Placed",
    val paymentMethod: String = "Card / UPI",
    val estimatedDelivery: String = "Within 45 mins",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

data class ReviewModel(
    @DocumentId val id: String = "",
    val productId: String = "",
    val userId: String = "",
    val authorName: String = "",
    val rating: Int = 5,
    val comment: String = "",
    @ServerTimestamp val createdAt: Timestamp? = null
)

data class BannerModel(
    @DocumentId val id: String = "",
    val title: String = "",
    val subtitle: String = "",
    val imageUrl: String = "",
    val promoCode: String = "",
    val active: Boolean = true,
    val sortOrder: Int = 0
)`,
  },
  {
    path: 'app/src/main/java/com/freshfruit/pro/data/repository/AuthenticationRepository.kt',
    layer: 'Repositories & Storage',
    title: 'AuthenticationRepository (Phone OTP + Credential Manager Google)',
    description:
      'Production Customer Auth: SMS OTP with auto-detect & Resend token, Credential Manager One Tap Google Sign-In, ID token verification, transactional Firestore user upsert, and Sign Out.',
    language: 'kotlin',
    code: `package com.freshfruit.pro.data.repository

import android.app.Activity
import android.content.Context
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.GetCredentialResponse
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialException
import androidx.credentials.exceptions.NoCredentialException
import com.freshfruit.pro.data.model.UserModel
import com.freshfruit.pro.data.remote.AuthErrorMapper
import com.freshfruit.pro.data.remote.FirebaseModule
import com.freshfruit.pro.data.remote.FirestoreCollections
import com.freshfruit.pro.data.remote.NetworkMonitor
import com.freshfruit.pro.data.remote.Resource
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.android.libraries.identity.googleid.GoogleIdTokenParsingException
import com.google.firebase.FirebaseException
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.PhoneAuthCredential
import com.google.firebase.auth.PhoneAuthOptions
import com.google.firebase.auth.PhoneAuthProvider
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.Source
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import java.security.MessageDigest
import java.util.UUID
import java.util.concurrent.TimeUnit

data class AuthSessionResult(
    val user: FirebaseUser,
    val profile: UserModel,
    val isNewUser: Boolean,
    val idToken: String
)

class AuthenticationRepository {
    private val auth = FirebaseModule.auth
    private val db = FirebaseModule.firestore

    val currentUser: FirebaseUser? get() = auth.currentUser

    /**
     * Persistent Authentication State Listener
     */
    fun observeAuthState(): Flow<FirebaseUser?> = callbackFlow {
        val listener = FirebaseAuth.AuthStateListener { firebaseAuth ->
            trySend(firebaseAuth.currentUser)
        }
        auth.addAuthStateListener(listener)
        awaitClose { auth.removeAuthStateListener(listener) }
    }

    /**
     * Observe the current user's Firestore document (uses offline cache automatically).
     */
    fun observeUserDocument(uid: String): Flow<UserModel?> = callbackFlow {
        val reg = db.collection(FirestoreCollections.USERS)
            .document(uid)
            .addSnapshotListener { snap, _ ->
                trySend(snap?.toObject(UserModel::class.java))
            }
        awaitClose { reg.remove() }
    }

    /**
     * Step 1: Send or Resend Firebase Phone Number SMS OTP.
     * Supports auto-detection via onVerificationCompleted and manual entry via onCodeSent.
     */
    fun sendPhoneOtp(
        rawPhoneNumber: String,
        activity: Activity,
        resendToken: PhoneAuthProvider.ForceResendingToken? = null,
        onCodeSent: (verificationId: String, token: PhoneAuthProvider.ForceResendingToken) -> Unit,
        onAutoVerified: (PhoneAuthCredential) -> Unit,
        onVerificationFailed: (String) -> Unit
    ) {
        if (!NetworkMonitor.isOnline.value) {
            onVerificationFailed("You appear to be offline. Connect to the internet to receive an SMS OTP.")
            return
        }

        val normalizedPhone = normalizeE164Phone(rawPhoneNumber)
        if (!normalizedPhone.startsWith("+") || normalizedPhone.length < 10) {
            onVerificationFailed("Enter a valid mobile number with country code (e.g., +919820451230).")
            return
        }

        val builder = PhoneAuthOptions.newBuilder(auth)
            .setPhoneNumber(normalizedPhone)
            .setTimeout(60L, TimeUnit.SECONDS)
            .setActivity(activity)
            .setCallbacks(object : PhoneAuthProvider.OnVerificationStateChangedCallbacks() {
                override fun onVerificationCompleted(credential: PhoneAuthCredential) {
                    // Triggered automatically on instant verification or SMS Retriever auto-detect
                    onAutoVerified(credential)
                }

                override fun onVerificationFailed(e: FirebaseException) {
                    onVerificationFailed(AuthErrorMapper.toUserMessage(e))
                }

                override fun onCodeSent(
                    verificationId: String,
                    token: PhoneAuthProvider.ForceResendingToken
                ) {
                    onCodeSent(verificationId, token)
                }
            })

        if (resendToken != null) {
            builder.setForceResendingToken(resendToken)
        }

        PhoneAuthProvider.verifyPhoneNumber(builder.build())
    }

    /**
     * Step 2 (Fallback): Manual 6-digit OTP verification.
     */
    suspend fun verifyPhoneOtp(verificationId: String, smsCode: String): Resource<AuthSessionResult> {
        val cleanCode = smsCode.trim()
        if (cleanCode.length != 6) {
            return Resource.Error("Please enter the 6-digit verification code.")
        }
        val credential = PhoneAuthProvider.getCredential(verificationId, cleanCode)
        return signInWithPhoneCredential(credential)
    }

    suspend fun signInWithPhoneCredential(credential: PhoneAuthCredential): Resource<AuthSessionResult> {
        if (!NetworkMonitor.isOnline.value) {
            return Resource.Error("Internet connection required to verify OTP.")
        }
        return runCatching {
            val authResult = auth.signInWithCredential(credential).await()
            val firebaseUser = authResult.user ?: error("Authenticated user missing")
            val isNewUser = authResult.additionalUserInfo?.isNewUser ?: false
            val idToken = verifyFirebaseIdTokenInternal(firebaseUser, forceRefresh = true)
            val profile = upsertUserInFirestore(
                user = firebaseUser,
                provider = "phone",
                fallbackName = "FreshFruit Customer"
            )
            Resource.Success(AuthSessionResult(firebaseUser, profile, isNewUser, idToken))
        }.getOrElse { Resource.Error(AuthErrorMapper.toUserMessage(it), it) }
    }

    /**
     * Google Sign-In using Android Credential Manager + Google Identity Services (One Tap).
     * Tries One Tap authorized accounts first; falls back to full Google account chooser if none cached.
     */
    suspend fun signInWithGoogleCredentialManager(
        activityContext: Context,
        webClientId: String = FirebaseModule.DEFAULT_WEB_CLIENT_ID
    ): Resource<AuthSessionResult> {
        if (!NetworkMonitor.isOnline.value) {
            return Resource.Error("You are offline. Connect to the internet to sign in with Google.")
        }

        val credentialManager = CredentialManager.create(activityContext)
        val rawNonce = UUID.randomUUID().toString()
        val hashedNonce = sha256(rawNonce)

        return try {
            val response = try {
                // Attempt 1: One Tap Sign-In (previously authorized Google accounts)
                val oneTapOption = buildGoogleIdOption(
                    webClientId = webClientId,
                    hashedNonce = hashedNonce,
                    filterByAuthorizedAccounts = true,
                    autoSelectEnabled = true
                )
                credentialManager.getCredential(
                    context = activityContext,
                    request = GetCredentialRequest.Builder()
                        .addCredentialOption(oneTapOption)
                        .build()
                )
            } catch (_: NoCredentialException) {
                // Attempt 2: Full Google Account Picker for first-time sign-in
                val signInOption = buildGoogleIdOption(
                    webClientId = webClientId,
                    hashedNonce = hashedNonce,
                    filterByAuthorizedAccounts = false,
                    autoSelectEnabled = false
                )
                credentialManager.getCredential(
                    context = activityContext,
                    request = GetCredentialRequest.Builder()
                        .addCredentialOption(signInOption)
                        .build()
                )
            }

            exchangeGoogleCredentialWithFirebase(response)
        } catch (_: GetCredentialCancellationException) {
            Resource.Error("Google Sign-In cancelled.")
        } catch (e: GetCredentialException) {
            Resource.Error(e.errorMessage?.toString() ?: "Google Sign-In unavailable on this device.", e)
        } catch (e: Exception) {
            Resource.Error(AuthErrorMapper.toUserMessage(e), e)
        }
    }

    private fun buildGoogleIdOption(
        webClientId: String,
        hashedNonce: String,
        filterByAuthorizedAccounts: Boolean,
        autoSelectEnabled: Boolean
    ): GetGoogleIdOption = GetGoogleIdOption.Builder()
        .setFilterByAuthorizedAccounts(filterByAuthorizedAccounts)
        .setServerClientId(webClientId)
        .setAutoSelectEnabled(autoSelectEnabled)
        .setNonce(hashedNonce)
        .build()

    private suspend fun exchangeGoogleCredentialWithFirebase(
        response: GetCredentialResponse
    ): Resource<AuthSessionResult> {
        val credential = response.credential
        if (credential !is CustomCredential ||
            credential.type != GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
        ) {
            return Resource.Error("Unexpected credential type returned by Google Identity Services.")
        }

        return try {
            val googleIdTokenCredential = GoogleIdTokenCredential.createFrom(credential.data)
            val firebaseCredential = GoogleAuthProvider.getCredential(googleIdTokenCredential.idToken, null)
            val authResult = auth.signInWithCredential(firebaseCredential).await()
            val firebaseUser = authResult.user ?: error("Google user missing after Firebase authentication")
            val isNewUser = authResult.additionalUserInfo?.isNewUser ?: false
            val idToken = verifyFirebaseIdTokenInternal(firebaseUser, forceRefresh = true)

            val profile = upsertUserInFirestore(
                user = firebaseUser,
                provider = "google",
                fallbackName = googleIdTokenCredential.displayName ?: "FreshFruit Customer",
                overridePhotoUrl = googleIdTokenCredential.profilePictureUri?.toString()
            )
            Resource.Success(AuthSessionResult(firebaseUser, profile, isNewUser, idToken))
        } catch (e: GoogleIdTokenParsingException) {
            Resource.Error("Failed to parse Google ID token.", e)
        } catch (e: Exception) {
            Resource.Error(AuthErrorMapper.toUserMessage(e), e)
        }
    }

    /**
     * Email/Password sign-in fallback.
     */
    suspend fun signInWithEmail(email: String, password: String): Resource<AuthSessionResult> {
        if (!NetworkMonitor.isOnline.value) {
            return Resource.Error("Internet connection required to sign in.")
        }
        return runCatching {
            val authResult = auth.signInWithEmailAndPassword(email.trim(), password).await()
            val firebaseUser = authResult.user ?: error("Authenticated user missing")
            val idToken = verifyFirebaseIdTokenInternal(firebaseUser, forceRefresh = true)
            val profile = upsertUserInFirestore(firebaseUser, provider = "password")
            Resource.Success(AuthSessionResult(firebaseUser, profile, false, idToken))
        }.getOrElse { Resource.Error(AuthErrorMapper.toUserMessage(it), it) }
    }

    /**
     * Security: Verifies Firebase ID token validity and expiration for the active session.
     */
    suspend fun verifyCurrentSessionToken(forceRefresh: Boolean = false): Resource<String> {
        val user = auth.currentUser ?: return Resource.Error("No authenticated user session.")
        return runCatching {
            Resource.Success(verifyFirebaseIdTokenInternal(user, forceRefresh))
        }.getOrElse { Resource.Error(AuthErrorMapper.toUserMessage(it), it) }
    }

    private suspend fun verifyFirebaseIdTokenInternal(
        user: FirebaseUser,
        forceRefresh: Boolean
    ): String {
        val tokenResult = user.getIdToken(forceRefresh).await()
        val token = tokenResult.token
        require(!token.isNullOrBlank()) { "Firebase ID token verification failed." }
        val expiresAtSec = tokenResult.expirationTimestamp
        if (expiresAtSec > 0 && (System.currentTimeMillis() / 1000L) >= expiresAtSec) {
            val refreshed = user.getIdToken(true).await()
            return refreshed.token ?: error("Unable to refresh expired Firebase ID token.")
        }
        return token
    }

    /**
     * User Management: Transactional upsert keyed by uid prevents duplicate user documents.
     * - First-time user: Creates users/{uid} with createdAt & lastLogin server timestamps.
     * - Existing user: Loads existing profile and updates lastLogin.
     */
    suspend fun upsertUserInFirestore(
        user: FirebaseUser,
        provider: String,
        fallbackName: String = "FreshFruit Customer",
        overridePhotoUrl: String? = null
    ): UserModel {
        val userRef = db.collection(FirestoreCollections.USERS).document(user.uid)

        return db.runTransaction { tx ->
            val snapshot = tx.get(userRef)
            if (!snapshot.exists()) {
                val resolvedName = user.displayName?.takeIf { it.isNotBlank() } ?: fallbackName
                val resolvedPhoto = overridePhotoUrl ?: user.photoUrl?.toString().orEmpty()
                val newUserPayload = hashMapOf(
                    "uid" to user.uid,
                    "name" to resolvedName,
                    "email" to (user.email ?: ""),
                    "phoneNumber" to (user.phoneNumber ?: ""),
                    "photoUrl" to resolvedPhoto,
                    "provider" to provider,
                    "createdAt" to FieldValue.serverTimestamp(),
                    "lastLogin" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
                tx.set(userRef, newUserPayload)
                UserModel(
                    uid = user.uid,
                    name = resolvedName,
                    email = user.email ?: "",
                    phoneNumber = user.phoneNumber ?: "",
                    photoUrl = resolvedPhoto,
                    provider = provider
                )
            } else {
                val existing = snapshot.toObject(UserModel::class.java) ?: UserModel(uid = user.uid)
                val resolvedName = existing.name.ifBlank {
                    user.displayName?.takeIf { it.isNotBlank() } ?: fallbackName
                }
                val resolvedEmail = existing.email.ifBlank { user.email ?: "" }
                val resolvedPhone = existing.phoneNumber.ifBlank { user.phoneNumber ?: "" }
                val resolvedPhoto = (overridePhotoUrl ?: user.photoUrl?.toString()).orEmpty()
                    .ifBlank { existing.photoUrl }

                tx.update(
                    userRef,
                    mapOf(
                        "name" to resolvedName,
                        "email" to resolvedEmail,
                        "phoneNumber" to resolvedPhone,
                        "photoUrl" to resolvedPhoto,
                        "provider" to provider,
                        "lastLogin" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                )
                existing.copy(
                    uid = user.uid,
                    name = resolvedName,
                    email = resolvedEmail,
                    phoneNumber = resolvedPhone,
                    photoUrl = resolvedPhoto,
                    provider = provider
                )
            }
        }.await()
    }

    /**
     * Load existing user profile (uses offline Firestore cache if disconnected).
     */
    suspend fun loadUserProfile(uid: String): Resource<UserModel?> = runCatching {
        val source = if (NetworkMonitor.isOnline.value) Source.DEFAULT else Source.CACHE
        val snap = db.collection(FirestoreCollections.USERS).document(uid).get(source).await()
        Resource.Success(snap.toObject(UserModel::class.java))
    }.getOrElse { Resource.Error(it.localizedMessage ?: "Failed to load profile", it) }

    suspend fun isCurrentUserAdmin(): Boolean {
        val uid = auth.currentUser?.uid ?: return false
        return runCatching {
            val doc = db.collection(FirestoreCollections.ADMINS).document(uid).get().await()
            doc.exists() && (doc.getBoolean("active") == true)
        }.getOrDefault(false)
    }

    /**
     * Signs out from both Credential Manager One Tap state and Firebase Authentication.
     */
    suspend fun signOut(context: Context) {
        runCatching {
            CredentialManager.create(context).clearCredentialState(ClearCredentialStateRequest())
        }
        auth.signOut()
    }

    private fun normalizeE164Phone(input: String): String {
        val stripped = input.replace(Regex("[\\\\s()-]"), "")
        return when {
            stripped.startsWith("+") -> stripped
            stripped.length == 10 -> "+91$stripped"
            else -> "+$stripped"
        }
    }

    private fun sha256(value: String): String {
        val bytes = MessageDigest.getInstance("SHA-256").digest(value.toByteArray())
        return bytes.joinToString("") { "%02x".format(it) }
    }
}`,
  },
  {
    path: 'app/src/main/java/com/freshfruit/pro/data/repository/ProductRepository.kt',
    layer: 'Repositories & Storage',
    title: 'ProductRepository (Pagination, Filters, Reviews, Admin CRUD)',
    description:
      'Efficient Firestore queries with cursor pagination (startAfter), category/search filtering, product details stream, banners, categories, reviews, and Admin CRUD.',
    language: 'kotlin',
    code: `package com.freshfruit.pro.data.repository

import com.freshfruit.pro.data.model.BannerModel
import com.freshfruit.pro.data.model.CategoryModel
import com.freshfruit.pro.data.model.ProductModel
import com.freshfruit.pro.data.model.ReviewModel
import com.freshfruit.pro.data.remote.FirebaseModule
import com.freshfruit.pro.data.remote.FirestoreCollections
import com.freshfruit.pro.data.remote.Resource
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.Query
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await

data class PaginatedProducts(
    val items: List<ProductModel>,
    val lastSnapshot: DocumentSnapshot?,
    val hasMore: Boolean
)

class ProductRepository {
    private val db = FirebaseModule.firestore
    private val productsCol = db.collection(FirestoreCollections.PRODUCTS)

    // Cursor-based pagination for Home Screen
    suspend fun fetchProductsPage(
        category: String? = null,
        pageSize: Long = 20,
        lastVisible: DocumentSnapshot? = null
    ): Resource<PaginatedProducts> = runCatching {
        var query: Query = productsCol.orderBy("name", Query.Direction.ASCENDING)
        if (!category.isNullOrBlank() && category != "All") {
            query = productsCol
                .whereEqualTo("category", category)
                .orderBy("name", Query.Direction.ASCENDING)
        }
        if (lastVisible != null) {
            query = query.startAfter(lastVisible)
        }

        val snap = query.limit(pageSize).get().await()
        val items = snap.toObjects(ProductModel::class.java)
        Resource.Success(
            PaginatedProducts(
                items = items,
                lastSnapshot = snap.documents.lastOrNull(),
                hasMore = snap.size().toLong() == pageSize
            )
        )
    }.getOrElse { Resource.Error(it.localizedMessage ?: "Failed to load fruits", it) }

    // Real-time stream for single Product Details Screen
    fun observeProduct(productId: String): Flow<Resource<ProductModel>> = callbackFlow {
        trySend(Resource.Loading)
        val reg = productsCol.document(productId).addSnapshotListener { snap, error ->
            if (error != null) {
                trySend(Resource.Error(error.localizedMessage ?: "Product sync failed", error))
                return@addSnapshotListener
            }
            val product = snap?.toObject(ProductModel::class.java)
            if (product != null) {
                trySend(Resource.Success(product))
            } else {
                trySend(Resource.Error("Product not found"))
            }
        }
        awaitClose { reg.remove() }
    }

    fun observeCategories(): Flow<List<CategoryModel>> = callbackFlow {
        val reg = db.collection(FirestoreCollections.CATEGORIES)
            .whereEqualTo("active", true)
            .orderBy("sortOrder")
            .addSnapshotListener { snap, _ ->
                trySend(snap?.toObjects(CategoryModel::class.java) ?: emptyList())
            }
        awaitClose { reg.remove() }
    }

    fun observeBanners(): Flow<List<BannerModel>> = callbackFlow {
        val reg = db.collection(FirestoreCollections.BANNERS)
            .whereEqualTo("active", true)
            .orderBy("sortOrder")
            .addSnapshotListener { snap, _ ->
                trySend(snap?.toObjects(BannerModel::class.java) ?: emptyList())
            }
        awaitClose { reg.remove() }
    }

    fun observeProductReviews(productId: String): Flow<List<ReviewModel>> = callbackFlow {
        val reg = db.collection(FirestoreCollections.REVIEWS)
            .whereEqualTo("productId", productId)
            .orderBy("createdAt", Query.Direction.DESCENDING)
            .limit(30)
            .addSnapshotListener { snap, _ ->
                trySend(snap?.toObjects(ReviewModel::class.java) ?: emptyList())
            }
        awaitClose { reg.remove() }
    }

    // --- Admin CRUD Operations ---
    suspend fun addProduct(product: ProductModel): Resource<String> = runCatching {
        val docRef = if (product.id.isBlank()) productsCol.document() else productsCol.document(product.id)
        val data = hashMapOf(
            "id" to docRef.id,
            "name" to product.name,
            "category" to product.category,
            "pricePerKg" to product.pricePerKg,
            "stockKg" to product.stockKg,
            "imageUrl" to product.imageUrl,
            "origin" to product.origin,
            "description" to product.description,
            "isFeatured" to product.isFeatured,
            "isOffer" to product.isOffer,
            "updatedAt" to FieldValue.serverTimestamp()
        )
        docRef.set(data).await()
        Resource.Success(docRef.id)
    }.getOrElse { Resource.Error(it.localizedMessage ?: "Add product failed", it) }

    suspend fun updateProduct(product: ProductModel): Resource<Unit> = runCatching {
        val updates = hashMapOf<String, Any>(
            "name" to product.name,
            "category" to product.category,
            "pricePerKg" to product.pricePerKg,
            "stockKg" to product.stockKg,
            "imageUrl" to product.imageUrl,
            "origin" to product.origin,
            "description" to product.description,
            "isFeatured" to product.isFeatured,
            "isOffer" to product.isOffer,
            "updatedAt" to FieldValue.serverTimestamp()
        )
        productsCol.document(product.id).update(updates).await()
        Resource.Success(Unit)
    }.getOrElse { Resource.Error(it.localizedMessage ?: "Update product failed", it) }

    suspend fun updateInventoryStock(productId: String, newStockKg: Double): Resource<Unit> = runCatching {
        productsCol.document(productId).update(
            mapOf(
                "stockKg" to newStockKg,
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
        Resource.Success(Unit)
    }.getOrElse { Resource.Error(it.localizedMessage ?: "Inventory update failed", it) }

    suspend fun deleteProduct(productId: String): Resource<Unit> = runCatching {
        productsCol.document(productId).delete().await()
        Resource.Success(Unit)
    }.getOrElse { Resource.Error(it.localizedMessage ?: "Delete product failed", it) }
}`,
  },
  {
    path: 'app/src/main/java/com/freshfruit/pro/data/repository/CartOrderRepository.kt',
    layer: 'Repositories & Storage',
    title: 'CartOrderRepository (Cart Sync, Atomic Checkout, Order History)',
    description:
      'Syncs /cart/{uid}/items, runs atomic Firestore transaction on Checkout to decrement product stockKg & create /orders/{id}, and streams order history.',
    language: 'kotlin',
    code: `package com.freshfruit.pro.data.repository

import com.freshfruit.pro.data.model.AddressModel
import com.freshfruit.pro.data.model.CartItemModel
import com.freshfruit.pro.data.model.OrderModel
import com.freshfruit.pro.data.model.ProductModel
import com.freshfruit.pro.data.remote.FirebaseModule
import com.freshfruit.pro.data.remote.FirestoreCollections
import com.freshfruit.pro.data.remote.Resource
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.Query
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await

class CartOrderRepository {
    private val db = FirebaseModule.firestore
    private val auth = FirebaseModule.auth

    private fun cartItemsRef(uid: String) =
        db.collection(FirestoreCollections.CART)
            .document(uid)
            .collection(FirestoreCollections.CART_ITEMS)

    fun observeCart(): Flow<List<CartItemModel>> = callbackFlow {
        val uid = auth.currentUser?.uid
        if (uid == null) {
            trySend(emptyList())
            close()
            return@callbackFlow
        }
        val reg = cartItemsRef(uid).addSnapshotListener { snap, _ ->
            trySend(snap?.toObjects(CartItemModel::class.java) ?: emptyList())
        }
        awaitClose { reg.remove() }
    }

    suspend fun upsertCartItem(product: ProductModel, quantityKg: Double): Resource<Unit> {
        val uid = auth.currentUser?.uid ?: return Resource.Error("Sign in required")
        return runCatching {
            val payload = hashMapOf(
                "userId" to uid,
                "productId" to product.id,
                "name" to product.name,
                "imageUrl" to product.imageUrl,
                "pricePerKg" to product.pricePerKg,
                "quantityKg" to quantityKg,
                "updatedAt" to FieldValue.serverTimestamp()
            )
            cartItemsRef(uid).document(product.id).set(payload).await()
            Resource.Success(Unit)
        }.getOrElse { Resource.Error(it.localizedMessage ?: "Failed to update cart", it) }
    }

    suspend fun removeCartItem(productId: String): Resource<Unit> {
        val uid = auth.currentUser?.uid ?: return Resource.Error("Sign in required")
        return runCatching {
            cartItemsRef(uid).document(productId).delete().await()
            Resource.Success(Unit)
        }.getOrElse { Resource.Error(it.localizedMessage ?: "Failed to remove item", it) }
    }

    // Atomic Checkout Transaction: verifies stock -> decrements stockKg -> creates order -> clears cart
    suspend fun placeOrder(
        customerName: String,
        customerPhone: String,
        address: AddressModel,
        cartItems: List<CartItemModel>,
        paymentMethod: String,
        discount: Double = 0.0
    ): Resource<String> {
        val uid = auth.currentUser?.uid ?: return Resource.Error("Sign in required")
        if (cartItems.isEmpty()) return Resource.Error("Cart is empty")

        return runCatching {
            val orderRef = db.collection(FirestoreCollections.ORDERS).document()
            val subtotal = cartItems.sumOf { it.pricePerKg * it.quantityKg }
            val deliveryFee = if (subtotal >= 499.0) 0.0 else 29.0
            val total = (subtotal - discount + deliveryFee).coerceAtLeast(1.0)

            db.runTransaction { tx ->
                // 1. Verify and decrement stock for each item
                for (item in cartItems) {
                    val productRef = db.collection(FirestoreCollections.PRODUCTS).document(item.productId)
                    val productSnap = tx.get(productRef)
                    val currentStock = productSnap.getDouble("stockKg") ?: 0.0
                    if (currentStock < item.quantityKg) {
                        throw IllegalStateException("Insufficient stock for \${item.name}")
                    }
                    tx.update(
                        productRef,
                        mapOf(
                            "stockKg" to (currentStock - item.quantityKg),
                            "updatedAt" to FieldValue.serverTimestamp()
                        )
                    )
                }

                // 2. Write Order document
                val orderData = hashMapOf(
                    "id" to orderRef.id,
                    "userId" to uid,
                    "customerName" to customerName,
                    "customerPhone" to customerPhone,
                    "address" to mapOf(
                        "label" to address.label,
                        "street" to address.street,
                        "city" to address.city,
                        "postalCode" to address.postalCode
                    ),
                    "items" to cartItems.map {
                        mapOf(
                            "productId" to it.productId,
                            "name" to it.name,
                            "imageUrl" to it.imageUrl,
                            "pricePerKg" to it.pricePerKg,
                            "quantityKg" to it.quantityKg,
                            "lineTotal" to (it.pricePerKg * it.quantityKg)
                        )
                    },
                    "subtotal" to subtotal,
                    "deliveryFee" to deliveryFee,
                    "discount" to discount,
                    "total" to total,
                    "status" to "Placed",
                    "paymentMethod" to paymentMethod,
                    "estimatedDelivery" to "Within 45 mins",
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
                tx.set(orderRef, orderData)

                // 3. Clear user cart items inside same atomic transaction
                for (item in cartItems) {
                    tx.delete(cartItemsRef(uid).document(item.productId))
                }
            }.await()

            Resource.Success(orderRef.id)
        }.getOrElse { Resource.Error(it.localizedMessage ?: "Checkout failed", it) }
    }

    fun observeUserOrders(): Flow<List<OrderModel>> = callbackFlow {
        val uid = auth.currentUser?.uid
        if (uid == null) {
            trySend(emptyList())
            close()
            return@callbackFlow
        }
        val reg = db.collection(FirestoreCollections.ORDERS)
            .whereEqualTo("userId", uid)
            .orderBy("createdAt", Query.Direction.DESCENDING)
            .limit(50)
            .addSnapshotListener { snap, _ ->
                trySend(snap?.toObjects(OrderModel::class.java) ?: emptyList())
            }
        awaitClose { reg.remove() }
    }

    // --- Admin: View All Orders & Update Status ---
    fun observeAllOrdersForAdmin(): Flow<List<OrderModel>> = callbackFlow {
        val reg = db.collection(FirestoreCollections.ORDERS)
            .orderBy("createdAt", Query.Direction.DESCENDING)
            .limit(100)
            .addSnapshotListener { snap, _ ->
                trySend(snap?.toObjects(OrderModel::class.java) ?: emptyList())
            }
        awaitClose { reg.remove() }
    }

    suspend fun updateOrderStatus(orderId: String, newStatus: String): Resource<Unit> = runCatching {
        db.collection(FirestoreCollections.ORDERS).document(orderId).update(
            mapOf(
                "status" to newStatus,
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
        Resource.Success(Unit)
    }.getOrElse { Resource.Error(it.localizedMessage ?: "Order status update failed", it) }
}`,
  },
  {
    path: 'app/src/main/java/com/freshfruit/pro/data/repository/UserAndStorageRepositories.kt',
    layer: 'Repositories & Storage',
    title: 'UserProfileRepository & Firebase StorageRepository',
    description:
      'Manages /users/{uid} profile & FCM token updates (with phoneNumber field matching Firestore Rules), /addresses CRUD, and Storage uploads.',
    language: 'kotlin',
    code: `package com.freshfruit.pro.data.repository

import android.net.Uri
import com.freshfruit.pro.data.model.AddressModel
import com.freshfruit.pro.data.model.UserModel
import com.freshfruit.pro.data.remote.FirebaseModule
import com.freshfruit.pro.data.remote.FirestoreCollections
import com.freshfruit.pro.data.remote.Resource
import com.google.firebase.firestore.FieldValue
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import java.util.UUID

class UserProfileRepository {
    private val db = FirebaseModule.firestore
    private val auth = FirebaseModule.auth

    fun observeUserProfile(): Flow<UserModel?> = callbackFlow {
        val uid = auth.currentUser?.uid
        if (uid == null) {
            trySend(null)
            close()
            return@callbackFlow
        }
        val reg = db.collection(FirestoreCollections.USERS).document(uid)
            .addSnapshotListener { snap, _ ->
                trySend(snap?.toObject(UserModel::class.java))
            }
        awaitClose { reg.remove() }
    }

    suspend fun updateProfile(name: String, phoneNumber: String, photoUrl: String? = null): Resource<Unit> {
        val uid = auth.currentUser?.uid ?: return Resource.Error("Sign in required")
        return runCatching {
            val updates = hashMapOf<String, Any>(
                "name" to name,
                "phoneNumber" to phoneNumber,
                "updatedAt" to FieldValue.serverTimestamp()
            )
            if (photoUrl != null) updates["photoUrl"] = photoUrl
            db.collection(FirestoreCollections.USERS).document(uid).update(updates).await()
            Resource.Success(Unit)
        }.getOrElse { Resource.Error(it.localizedMessage ?: "Profile update failed", it) }
    }

    fun observeAddresses(): Flow<List<AddressModel>> = callbackFlow {
        val uid = auth.currentUser?.uid
        if (uid == null) {
            trySend(emptyList())
            close()
            return@callbackFlow
        }
        val reg = db.collection(FirestoreCollections.ADDRESSES)
            .whereEqualTo("userId", uid)
            .addSnapshotListener { snap, _ ->
                trySend(snap?.toObjects(AddressModel::class.java) ?: emptyList())
            }
        awaitClose { reg.remove() }
    }

    suspend fun saveAddress(address: AddressModel): Resource<String> {
        val uid = auth.currentUser?.uid ?: return Resource.Error("Sign in required")
        return runCatching {
            val docRef = if (address.id.isBlank()) {
                db.collection(FirestoreCollections.ADDRESSES).document()
            } else {
                db.collection(FirestoreCollections.ADDRESSES).document(address.id)
            }
            val payload = hashMapOf(
                "id" to docRef.id,
                "userId" to uid,
                "label" to address.label,
                "recipientName" to address.recipientName,
                "phone" to address.phone,
                "street" to address.street,
                "city" to address.city,
                "postalCode" to address.postalCode,
                "isDefault" to address.isDefault,
                "updatedAt" to FieldValue.serverTimestamp()
            )
            docRef.set(payload).await()
            Resource.Success(docRef.id)
        }.getOrElse { Resource.Error(it.localizedMessage ?: "Failed to save address", it) }
    }
}

class StorageRepository {
    private val storage = FirebaseModule.storage

    suspend fun uploadProductImage(imageUri: Uri, productId: String = UUID.randomUUID().toString()): Resource<String> =
        uploadImage("products/\$productId.jpg", imageUri)

    suspend fun uploadUserProfileImage(uid: String, imageUri: Uri): Resource<String> =
        uploadImage("users/\$uid/profile.jpg", imageUri)

    suspend fun uploadBannerImage(bannerId: String = UUID.randomUUID().toString(), imageUri: Uri): Resource<String> =
        uploadImage("banners/\$bannerId.jpg", imageUri)

    private suspend fun uploadImage(storagePath: String, uri: Uri): Resource<String> = runCatching {
        val ref = storage.reference.child(storagePath)
        ref.putFile(uri).await()
        val downloadUrl = ref.downloadUrl.await().toString()
        Resource.Success(downloadUrl)
    }.getOrElse { Resource.Error(it.localizedMessage ?: "Image upload failed", it) }
}`,
  },
  {
    path: 'app/src/main/java/com/freshfruit/pro/service/FreshFruitMessagingService.kt',
    layer: 'FCM & ViewModels',
    title: 'Firebase Cloud Messaging Service (Orders & Promos)',
    description:
      'Handles FCM token refresh sync to /users/{uid} and routes order confirmation, out-for-delivery, and promotional notifications.',
    language: 'kotlin',
    code: `package com.freshfruit.pro.service

import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build
import androidx.core.app.NotificationCompat
import com.freshfruit.pro.R
import com.freshfruit.pro.data.remote.FirebaseModule
import com.freshfruit.pro.data.remote.FirestoreCollections
import com.google.firebase.firestore.FieldValue
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

class FreshFruitMessagingService : FirebaseMessagingService() {

    override fun onNewToken(token: String) {
        super.onNewToken(token)
        val uid = FirebaseModule.auth.currentUser?.uid ?: return
        FirebaseModule.firestore.collection(FirestoreCollections.USERS)
            .document(uid)
            .update(
                mapOf(
                    "fcmToken" to token,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            )
    }

    override fun onMessageReceived(message: RemoteMessage) {
        super.onMessageReceived(message)
        val type = message.data["type"] ?: "order"
        val title = message.notification?.title ?: message.data["title"] ?: "Fresh Fruit Pro"
        val body = message.notification?.body ?: message.data["body"] ?: "Update on your fresh fruit order"

        val channelId = if (type == "promo") PROMO_CHANNEL_ID else ORDERS_CHANNEL_ID
        showNotification(channelId, title, body)
    }

    private fun showNotification(channelId: String, title: String, body: String) {
        val manager = getSystemService(NOTIFICATION_SERVICE) as NotificationManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val orderChannel = NotificationChannel(
                ORDERS_CHANNEL_ID,
                "Order & Delivery Updates",
                NotificationManager.IMPORTANCE_HIGH
            )
            val promoChannel = NotificationChannel(
                PROMO_CHANNEL_ID,
                "Seasonal Harvest Offers",
                NotificationManager.IMPORTANCE_DEFAULT
            )
            manager.createNotificationChannel(orderChannel)
            manager.createNotificationChannel(promoChannel)
        }

        val notification = NotificationCompat.Builder(this, channelId)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(body)
            .setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .build()

        manager.notify(System.currentTimeMillis().toInt(), notification)
    }

    companion object {
        const val ORDERS_CHANNEL_ID = "freshfruit_orders_channel"
        const val PROMO_CHANNEL_ID = "freshfruit_promo_channel"

        fun subscribeDefaultTopics() {
            FirebaseModule.messaging.subscribeToTopic("seasonal_promotions")
        }
    }
}`,
  },
  {
    path: 'app/src/main/java/com/freshfruit/pro/viewmodel/AuthViewModel.kt',
    layer: 'FCM & ViewModels',
    title: 'AuthViewModel (Phone OTP, Resend Timer, Google One Tap, Session)',
    description:
      'Dedicated Customer Auth ViewModel exposing AuthUiState StateFlow: loading states, 60s resend countdown, auto-detected OTP, Credential Manager Google Sign-In, offline tracking, and Sign Out.',
    language: 'kotlin',
    code: `package com.freshfruit.pro.viewmodel

import android.app.Activity
import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.freshfruit.pro.data.model.GoogleUserProfile
import com.freshfruit.pro.data.model.UserModel
import com.freshfruit.pro.data.remote.NetworkMonitor
import com.freshfruit.pro.data.remote.Resource
import com.freshfruit.pro.data.repository.AuthSessionResult
import com.freshfruit.pro.data.repository.AuthenticationRepository
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.PhoneAuthProvider
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class AuthUiState(
    val isLoading: Boolean = false,
    val isSendingOtp: Boolean = false,
    val isVerifyingOtp: Boolean = false,
    val isGoogleSigningIn: Boolean = false,
    val isAuthenticated: Boolean = false,
    val isOffline: Boolean = false,
    val isOtpSent: Boolean = false,
    val isNewUser: Boolean = false,
    val verificationId: String? = null,
    val resendCooldownSec: Int = 0,
    val firebaseUser: FirebaseUser? = null,
    val userProfile: UserModel? = null,
    val googleProfile: GoogleUserProfile? = null,
    val idTokenVerified: Boolean = false,
    val errorMessage: String? = null,
    val statusMessage: String? = null
)

class AuthViewModel(
    private val repo: AuthenticationRepository = AuthenticationRepository()
) : ViewModel() {

    private val _uiState = MutableStateFlow(
        AuthUiState(
            isAuthenticated = repo.currentUser != null,
            firebaseUser = repo.currentUser,
            isOffline = !NetworkMonitor.isOnline.value
        )
    )
    val uiState: StateFlow<AuthUiState> = _uiState.asStateFlow()

    private var resendToken: PhoneAuthProvider.ForceResendingToken? = null
    private var lastPhoneNumber: String? = null
    private var cooldownJob: Job? = null
    private var profileObserverJob: Job? = null

    init {
        observeAuthSession()
        observeNetworkConnectivity()
    }

    private fun observeAuthSession() {
        viewModelScope.launch {
            repo.observeAuthState().collect { user ->
                if (user == null) {
                    profileObserverJob?.cancel()
                    _uiState.update {
                        it.copy(
                            isAuthenticated = false,
                            firebaseUser = null,
                            userProfile = null,
                            googleProfile = null,
                            idTokenVerified = false
                        )
                    }
                } else {
                    _uiState.update {
                        it.copy(
                            isAuthenticated = true,
                            firebaseUser = user,
                            googleProfile = GoogleUserProfile(
                                uid = user.uid,
                                name = user.displayName.orEmpty(),
                                email = user.email.orEmpty(),
                                photoUrl = user.photoUrl?.toString().orEmpty()
                            )
                        )
                    }
                    syncExistingSessionProfile(user)
                }
            }
        }
    }

    private fun syncExistingSessionProfile(user: FirebaseUser) {
        profileObserverJob?.cancel()
        profileObserverJob = viewModelScope.launch {
            repo.observeUserDocument(user.uid).collect { doc ->
                if (doc != null) {
                    _uiState.update { it.copy(userProfile = doc) }
                }
            }
        }
        viewModelScope.launch {
            val tokenValid = repo.verifyCurrentSessionToken(forceRefresh = false) is Resource.Success
            val cachedOrRemote = repo.loadUserProfile(user.uid)
            val existingProfile = (cachedOrRemote as? Resource.Success)?.data
            _uiState.update {
                it.copy(
                    idTokenVerified = tokenValid,
                    userProfile = existingProfile ?: it.userProfile
                )
            }
        }
    }

    private fun observeNetworkConnectivity() {
        viewModelScope.launch {
            NetworkMonitor.isOnline.collect { online ->
                _uiState.update { it.copy(isOffline = !online) }
            }
        }
    }

    fun sendPhoneOtp(phoneNumber: String, activity: Activity) {
        lastPhoneNumber = phoneNumber
        _uiState.update {
            it.copy(
                isLoading = true,
                isSendingOtp = true,
                errorMessage = null,
                statusMessage = null
            )
        }
        repo.sendPhoneOtp(
            rawPhoneNumber = phoneNumber,
            activity = activity,
            resendToken = null,
            onCodeSent = { vid, token ->
                resendToken = token
                startResendCooldown()
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        isSendingOtp = false,
                        isOtpSent = true,
                        verificationId = vid,
                        statusMessage = "SMS verification code sent."
                    )
                }
            },
            onAutoVerified = { credential ->
                // Auto-detected SMS OTP or instant Google Play verification
                viewModelScope.launch {
                    _uiState.update {
                        it.copy(isLoading = true, isVerifyingOtp = true, errorMessage = null)
                    }
                    handleAuthResult(repo.signInWithPhoneCredential(credential))
                }
            },
            onVerificationFailed = { msg ->
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        isSendingOtp = false,
                        errorMessage = msg
                    )
                }
            }
        )
    }

    fun resendPhoneOtp(activity: Activity) {
        val phone = lastPhoneNumber
        if (phone.isNullOrBlank()) {
            _uiState.update { it.copy(errorMessage = "Enter a phone number first.") }
            return
        }
        if (_uiState.value.resendCooldownSec > 0) return

        _uiState.update {
            it.copy(isLoading = true, isSendingOtp = true, errorMessage = null)
        }
        repo.sendPhoneOtp(
            rawPhoneNumber = phone,
            activity = activity,
            resendToken = resendToken,
            onCodeSent = { vid, token ->
                resendToken = token
                startResendCooldown()
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        isSendingOtp = false,
                        isOtpSent = true,
                        verificationId = vid,
                        statusMessage = "New OTP sent to \$phone"
                    )
                }
            },
            onAutoVerified = { credential ->
                viewModelScope.launch {
                    handleAuthResult(repo.signInWithPhoneCredential(credential))
                }
            },
            onVerificationFailed = { msg ->
                _uiState.update {
                    it.copy(isLoading = false, isSendingOtp = false, errorMessage = msg)
                }
            }
        )
    }

    fun verifyManualOtp(smsCode: String) {
        val vid = _uiState.value.verificationId
        if (vid.isNullOrBlank()) {
            _uiState.update { it.copy(errorMessage = "Please request an OTP code first.") }
            return
        }
        viewModelScope.launch {
            _uiState.update {
                it.copy(isLoading = true, isVerifyingOtp = true, errorMessage = null)
            }
            handleAuthResult(repo.verifyPhoneOtp(vid, smsCode))
        }
    }

    fun signInWithGoogle(activityContext: Context) {
        viewModelScope.launch {
            _uiState.update {
                it.copy(
                    isLoading = true,
                    isGoogleSigningIn = true,
                    errorMessage = null,
                    statusMessage = null
                )
            }
            handleAuthResult(repo.signInWithGoogleCredentialManager(activityContext))
        }
    }

    fun signInWithEmail(email: String, password: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            handleAuthResult(repo.signInWithEmail(email, password))
        }
    }

    private fun handleAuthResult(result: Resource<AuthSessionResult>) {
        when (result) {
            is Resource.Success -> {
                val data = result.data
                cooldownJob?.cancel()
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        isSendingOtp = false,
                        isVerifyingOtp = false,
                        isGoogleSigningIn = false,
                        isAuthenticated = true,
                        isOtpSent = false,
                        isNewUser = data.isNewUser,
                        resendCooldownSec = 0,
                        firebaseUser = data.user,
                        userProfile = data.profile,
                        googleProfile = GoogleUserProfile(
                            uid = data.profile.uid,
                            name = data.profile.name,
                            email = data.profile.email,
                            photoUrl = data.profile.photoUrl
                        ),
                        idTokenVerified = data.idToken.isNotBlank(),
                        errorMessage = null,
                        statusMessage = if (data.isNewUser) "Welcome to Fresh Fruit Pro!" else "Welcome back!"
                    )
                }
            }
            is Resource.Error -> {
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        isSendingOtp = false,
                        isVerifyingOtp = false,
                        isGoogleSigningIn = false,
                        errorMessage = result.message
                    )
                }
            }
            else -> Unit
        }
    }

    private fun startResendCooldown(seconds: Int = 60) {
        cooldownJob?.cancel()
        cooldownJob = viewModelScope.launch {
            for (remaining in seconds downTo 0) {
                _uiState.update { it.copy(resendCooldownSec = remaining) }
                if (remaining > 0) delay(1000L)
            }
        }
    }

    fun clearMessages() {
        _uiState.update { it.copy(errorMessage = null, statusMessage = null) }
    }

    fun signOut(context: Context) {
        viewModelScope.launch {
            cooldownJob?.cancel()
            repo.signOut(context)
            resendToken = null
            lastPhoneNumber = null
            _uiState.value = AuthUiState(isOffline = !NetworkMonitor.isOnline.value)
        }
    }
}`,
  },
  {
    path: 'app/src/main/java/com/freshfruit/pro/viewmodel/FreshFruitViewModels.kt',
    layer: 'FCM & ViewModels',
    title: 'Commerce ViewModels (Home/Product, Cart/Order, Profile, Admin)',
    description:
      'StateFlow ViewModels with loading states, cursor pagination, error handling, and admin CRUD for existing Home, Cart, Profile, and Admin screens.',
    language: 'kotlin',
    code: `package com.freshfruit.pro.viewmodel

import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.freshfruit.pro.data.model.AddressModel
import com.freshfruit.pro.data.model.CartItemModel
import com.freshfruit.pro.data.model.OrderModel
import com.freshfruit.pro.data.model.ProductModel
import com.freshfruit.pro.data.model.UserModel
import com.freshfruit.pro.data.repository.CartOrderRepository
import com.freshfruit.pro.data.repository.ProductRepository
import com.freshfruit.pro.data.repository.StorageRepository
import com.freshfruit.pro.data.repository.UserProfileRepository
import com.freshfruit.pro.data.remote.Resource
import com.google.firebase.firestore.DocumentSnapshot
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class HomeProductViewModel(
    private val repo: ProductRepository = ProductRepository()
) : ViewModel() {
    private val _productsState = MutableStateFlow<Resource<List<ProductModel>>>(Resource.Loading)
    val productsState: StateFlow<Resource<List<ProductModel>>> = _productsState.asStateFlow()

    private var lastSnapshot: DocumentSnapshot? = null
    private var hasMore = true
    private var activeCategory: String? = null
    private val loadedItems = mutableListOf<ProductModel>()

    val categories = repo.observeCategories()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val banners = repo.observeBanners()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    init {
        loadProducts(category = null, reset = true)
    }

    fun loadProducts(category: String? = activeCategory, reset: Boolean = false) = viewModelScope.launch {
        if (reset) {
            activeCategory = category
            lastSnapshot = null
            hasMore = true
            loadedItems.clear()
            _productsState.value = Resource.Loading
        }
        if (!hasMore) return@launch

        when (val res = repo.fetchProductsPage(category = activeCategory, lastVisible = lastSnapshot)) {
            is Resource.Success -> {
                loadedItems.addAll(res.data.items)
                lastSnapshot = res.data.lastSnapshot
                hasMore = res.data.hasMore
                _productsState.value = Resource.Success(loadedItems.toList())
            }
            is Resource.Error -> _productsState.value = res
            else -> Unit
        }
    }

    fun observeProductDetail(productId: String): StateFlow<Resource<ProductModel>> =
        repo.observeProduct(productId)
            .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), Resource.Loading)
}

class CartOrderViewModel(
    private val repo: CartOrderRepository = CartOrderRepository()
) : ViewModel() {
    val cartItems: StateFlow<List<CartItemModel>> = repo.observeCart()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val orderHistory: StateFlow<List<OrderModel>> = repo.observeUserOrders()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _checkoutState = MutableStateFlow<Resource<String>>(Resource.Idle)
    val checkoutState: StateFlow<Resource<String>> = _checkoutState.asStateFlow()

    fun addOrUpdateCart(product: ProductModel, qtyKg: Double) = viewModelScope.launch {
        repo.upsertCartItem(product, qtyKg)
    }

    fun removeFromCart(productId: String) = viewModelScope.launch {
        repo.removeCartItem(productId)
    }

    fun placeOrder(
        customerName: String,
        customerPhone: String,
        address: AddressModel,
        paymentMethod: String
    ) = viewModelScope.launch {
        _checkoutState.value = Resource.Loading
        _checkoutState.value = repo.placeOrder(
            customerName = customerName,
            customerPhone = customerPhone,
            address = address,
            cartItems = cartItems.value,
            paymentMethod = paymentMethod
        )
    }
}

class ProfileViewModel(
    private val userRepo: UserProfileRepository = UserProfileRepository(),
    private val storageRepo: StorageRepository = StorageRepository()
) : ViewModel() {
    val userProfile: StateFlow<UserModel?> = userRepo.observeUserProfile()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)

    val addresses: StateFlow<List<AddressModel>> = userRepo.observeAddresses()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun saveProfile(name: String, phoneNumber: String, avatarUri: Uri? = null) = viewModelScope.launch {
        val uid = userProfile.value?.uid ?: return@launch
        val uploadedUrl = if (avatarUri != null) {
            (storageRepo.uploadUserProfileImage(uid, avatarUri) as? Resource.Success)?.data
        } else null
        userRepo.updateProfile(name, phoneNumber, uploadedUrl)
    }

    fun saveAddress(address: AddressModel) = viewModelScope.launch {
        userRepo.saveAddress(address)
    }
}

class AdminViewModel(
    private val productRepo: ProductRepository = ProductRepository(),
    private val orderRepo: CartOrderRepository = CartOrderRepository(),
    private val storageRepo: StorageRepository = StorageRepository()
) : ViewModel() {
    val allOrders: StateFlow<List<OrderModel>> = orderRepo.observeAllOrdersForAdmin()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _adminActionState = MutableStateFlow<Resource<Unit>>(Resource.Idle)
    val adminActionState: StateFlow<Resource<Unit>> = _adminActionState.asStateFlow()

    fun saveProductWithImage(product: ProductModel, imageUri: Uri?, isEdit: Boolean) = viewModelScope.launch {
        _adminActionState.value = Resource.Loading
        val finalUrl = if (imageUri != null) {
            when (val upload = storageRepo.uploadProductImage(imageUri)) {
                is Resource.Success -> upload.data
                is Resource.Error -> {
                    _adminActionState.value = upload
                    return@launch
                }
                else -> product.imageUrl
            }
        } else product.imageUrl

        val updated = product.copy(imageUrl = finalUrl)
        _adminActionState.value = if (isEdit) {
            productRepo.updateProduct(updated)
        } else {
            when (val res = productRepo.addProduct(updated)) {
                is Resource.Success -> Resource.Success(Unit)
                is Resource.Error -> res
                else -> Resource.Idle
            }
        }
    }

    fun updateInventory(productId: String, stockKg: Double) = viewModelScope.launch {
        _adminActionState.value = productRepo.updateInventoryStock(productId, stockKg)
    }

    fun deleteProduct(productId: String) = viewModelScope.launch {
        _adminActionState.value = productRepo.deleteProduct(productId)
    }

    fun updateOrderStatus(orderId: String, status: String) = viewModelScope.launch {
        _adminActionState.value = orderRepo.updateOrderStatus(orderId, status)
    }
}`,
  },
  {
    path: 'app/src/main/java/com/freshfruit/pro/integration/ExistingScreenBindings.kt',
    layer: 'Screen Integration & Rules',
    title: 'Existing Activity & Fragment Bindings (Auth + Store + Cart)',
    description:
      'Drop-in Kotlin integration connecting your existing Login, OTP, Google Sign-In, Home, Cart, and Profile screens to AuthViewModel & commerce ViewModels with zero XML changes.',
    language: 'kotlin',
    code: `package com.freshfruit.pro.integration

import androidx.activity.ComponentActivity
import androidx.activity.viewModels
import androidx.fragment.app.Fragment
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import com.freshfruit.pro.data.remote.Resource
import com.freshfruit.pro.viewmodel.AuthViewModel
import com.freshfruit.pro.viewmodel.CartOrderViewModel
import com.freshfruit.pro.viewmodel.HomeProductViewModel
import com.freshfruit.pro.viewmodel.ProfileViewModel
import kotlinx.coroutines.launch

/**
 * 1) Drop-in Customer Authentication Binding for your EXISTING Login/OTP Activity.
 * Keep your existing XML layout, buttons, EditTexts, and navigation 100% unchanged.
 */
class AuthActivityFirebaseBinding(
    private val activity: ComponentActivity,
    private val onAuthenticated: () -> Unit,
    private val onShowOtpInput: () -> Unit,
    private val onRenderLoading: (Boolean) -> Unit,
    private val onRenderCooldown: (Int) -> Unit,
    private val onRenderOffline: (Boolean) -> Unit,
    private val onShowError: (String) -> Unit
) {
    private val authVm: AuthViewModel by activity.viewModels()

    fun bind() {
        activity.lifecycleScope.launch {
            activity.repeatOnLifecycle(Lifecycle.State.STARTED) {
                authVm.uiState.collect { state ->
                    onRenderLoading(state.isLoading)
                    onRenderOffline(state.isOffline)
                    onRenderCooldown(state.resendCooldownSec)

                    if (state.isOtpSent) {
                        onShowOtpInput()
                    }
                    state.errorMessage?.let { message ->
                        onShowError(message)
                        authVm.clearMessages()
                    }
                    if (state.isAuthenticated && state.userProfile != null) {
                        onAuthenticated()
                    }
                }
            }
        }
    }

    // Wire directly to your existing XML button click listeners:
    fun onSendOtpClick(phoneNumber: String) = authVm.sendPhoneOtp(phoneNumber, activity)
    fun onResendOtpClick() = authVm.resendPhoneOtp(activity)
    fun onVerifyOtpClick(smsCode: String) = authVm.verifyManualOtp(smsCode)
    fun onGoogleSignInClick() = authVm.signInWithGoogle(activity)
    fun onSignOutClick() = authVm.signOut(activity)
}

/**
 * 2) Existing Home Screen Fragment Binding
 */
class HomeScreenFirebaseBinding(private val fragment: Fragment) {
    private val homeVm: HomeProductViewModel by fragment.viewModels()

    fun bind() {
        fragment.viewLifecycleOwner.lifecycleScope.launch {
            fragment.viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    homeVm.productsState.collect { state ->
                        when (state) {
                            is Resource.Loading -> { /* existingProgressBar.visibility = View.VISIBLE */ }
                            is Resource.Success -> { /* existingAdapter.submitList(state.data) */ }
                            is Resource.Error -> { /* showExistingErrorToast(state.message) */ }
                            else -> Unit
                        }
                    }
                }
                launch {
                    homeVm.categories.collect { categories ->
                        /* existingCategoryAdapter.submitList(categories) */
                    }
                }
                launch {
                    homeVm.banners.collect { banners ->
                        /* existingBannerAdapter.submitList(banners) */
                    }
                }
            }
        }
    }
}

/**
 * 3) Existing Cart, Checkout & Order History Fragment Binding
 */
class CartCheckoutFirebaseBinding(private val fragment: Fragment) {
    private val cartVm: CartOrderViewModel by fragment.viewModels()
    private val profileVm: ProfileViewModel by fragment.viewModels()

    fun bind() {
        fragment.viewLifecycleOwner.lifecycleScope.launch {
            fragment.viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                launch {
                    cartVm.cartItems.collect { items ->
                        /* existingCartAdapter.submitList(items) */
                        val subtotal = items.sumOf { it.pricePerKg * it.quantityKg }
                        /* existingTotalText.text = "₹%.2f".format(subtotal) */
                    }
                }
                launch {
                    cartVm.orderHistory.collect { orders ->
                        /* existingOrderHistoryAdapter.submitList(orders) */
                    }
                }
                launch {
                    profileVm.userProfile.collect { user ->
                        /* existingNameText.text = user?.name */
                    }
                }
            }
        }
    }
}`,
  },
  {
    path: 'firebase/firestore.rules',
    layer: 'Screen Integration & Rules',
    title: 'Hardened Firestore Security Rules (Deployed)',
    description:
      'Deployed production security rules enforcing verified user auth, PII isolation for /users/{uid}, immutable uid/createdAt, server-timestamp lastLogin, and admin RBAC.',
    language: 'rules',
    code: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }

    function isSignedIn() { return request.auth != null; }
    function isVerifiedUser() {
      return isSignedIn() && (
        request.auth.token.email_verified == true ||
        request.auth.token.phone_number != null
      );
    }
    function isValidId(id) {
      return id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$');
    }
    function incoming() { return request.resource.data; }
    function existing() { return resource.data; }
    function isOwner(uid) { return isSignedIn() && request.auth.uid == uid; }
    function isAdmin() {
      return isSignedIn() && (
        exists(/databases/$(database)/documents/admins/$(request.auth.uid)) ||
        (request.auth.token.email == 'amankr970874@gmail.com' && request.auth.token.email_verified == true)
      );
    }

    function isValidUser(data, uid) {
      return data.keys().hasAll(['uid', 'name', 'provider', 'createdAt', 'lastLogin'])
        && data.keys().hasOnly(['uid', 'name', 'email', 'phoneNumber', 'photoUrl', 'provider', 'fcmToken', 'createdAt', 'lastLogin', 'updatedAt'])
        && data.uid is string && data.uid == uid && data.uid.size() <= 128
        && data.name is string && data.name.size() >= 1 && data.name.size() <= 120
        && (!('email' in data) || (data.email is string && data.email.size() <= 200))
        && (!('phoneNumber' in data) || (data.phoneNumber is string && data.phoneNumber.size() <= 32))
        && (!('photoUrl' in data) || (data.photoUrl is string && data.photoUrl.size() <= 1000))
        && data.provider is string && data.provider in ['phone', 'google', 'password']
        && (!('fcmToken' in data) || (data.fcmToken is string && data.fcmToken.size() <= 512))
        && data.createdAt is timestamp
        && data.lastLogin is timestamp
        && (!('updatedAt' in data) || data.updatedAt is timestamp);
    }

    match /users/{userId} {
      allow get: if isValidId(userId) && (isOwner(userId) || isAdmin());
      allow list: if isAdmin();
      allow create: if isValidId(userId)
        && isVerifiedUser()
        && isOwner(userId)
        && isValidUser(incoming(), userId)
        && incoming().createdAt == request.time
        && incoming().lastLogin == request.time;
      allow update: if isValidId(userId)
        && isVerifiedUser()
        && isValidUser(incoming(), userId)
        && incoming().uid == existing().uid
        && incoming().createdAt == existing().createdAt
        && (incoming().lastLogin == request.time || incoming().lastLogin == existing().lastLogin)
        && (
          isAdmin() ||
          (isOwner(userId) && incoming().diff(existing()).affectedKeys().hasOnly(['name', 'email', 'phoneNumber', 'photoUrl', 'provider', 'fcmToken', 'lastLogin', 'updatedAt']))
        );
      allow delete: if false;
    }

    // Full ruleset (admins, categories, products, cart, addresses, orders, reviews, banners)
    // deployed to nomadic-mechanism-z7cdj / ai-studio-freshfruit-8bc2a7f5-564d-4129-b16b-6b5cd0c7685c
  }
}`,
  },
];
