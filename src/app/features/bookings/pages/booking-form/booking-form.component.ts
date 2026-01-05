import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';

import { RoomService } from '../../../halls/services/room.service';
import { BookingService } from '../../services/booking.service';
import { AuthService } from '../../../auth/services/auth.service';
import { WalletService, Wallet, WalletTransaction } from '../../../payments/services/wallet.service';
import { Room, Addon } from '../../../../core/models/room.model';
import { BookingFormData } from '../../../../core/models/booking.model';
import { LoadingComponent } from '../../../../shared/components/loading/loading.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
// import { Wallet } from '../../../payments/services/wallet.service';

interface Step {
  number: number;
  title: string;
  completed: boolean;
}

// Payment method types
type PaymentMethod = 'wallet' | 'upi' | 'debit-card' | 'credit-card' | 'net-banking';

interface PaymentOption {
  id: PaymentMethod;
  name: string;
  icon: string;
  description: string;
}

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, LoadingComponent, ButtonComponent],
  templateUrl: './booking-form.html',
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    
    .animate-fadeIn {
      animation: fadeIn 0.3s ease-out;
    }
    
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
    
    .animate-pulse {
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
    
    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }
    
    .shimmer {
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
    }
  `]
})
export class BookingFormComponent implements OnInit {
  // Component state
  currentStep = 1;
  loading = false;
  error = '';
  submitting = false;
  showSuccessModal = false;
  termsAccepted = false;
  bookingCode = '';
  isNavigating = false; // Prevent double-clicking Next button

  // Availability checking
  checkingAvailability = false;
  availabilityError = '';
  availabilityChecked = false;

  // Form and data
  bookingForm!: FormGroup;
  selectedRoom: Room | null = null;
  availableAddons: Addon[] = [];
  selectedAddons: { [addonId: number]: number } = {};

  // Payment related
  wallet: Wallet | null = null;
  walletLoading = false;
  selectedPaymentMethod: PaymentMethod | null = null;
  useWallet = false;
  walletAmountToUse = 0;
  remainingAmountToPay = 0;
  paymentProcessing = false;
  paymentCompleted = false;
  walletPaymentCompleted = false;
  otherPaymentCompleted = false;
  paymentError = '';

  // Payment options
  paymentOptions: PaymentOption[] = [
    { id: 'upi', name: 'UPI', icon: 'fa-mobile-alt', description: 'Pay using UPI apps like GPay, PhonePe, Paytm' },
    { id: 'debit-card', name: 'Debit Card', icon: 'fa-credit-card', description: 'Pay using Visa, Mastercard, RuPay' },
    { id: 'credit-card', name: 'Credit Card', icon: 'fa-credit-card', description: 'Pay using Visa, Mastercard, Amex' },
    { id: 'net-banking', name: 'Net Banking', icon: 'fa-university', description: 'Pay directly from your bank account' }
  ];

  // Steps configuration - Now includes Payment step
  steps: Step[] = [
    { number: 1, title: 'Date & Time', completed: false },
    { number: 2, title: 'Personal Info', completed: false },
    { number: 3, title: 'Add-ons', completed: false },
    { number: 4, title: 'Review', completed: false },
    { number: 5, title: 'Payment', completed: false }
  ];

  // Time slots (8 AM to 10 PM)
  timeSlots: string[] = [];
  minDate = '';

  // Computed values
  get duration(): number {
    const start = this.bookingForm.get('checkInTime')?.value;
    const end = this.bookingForm.get('checkOutTime')?.value;
    if (start && end) {
      const startHour = parseInt(start.split(':')[0]);
      const endHour = parseInt(end.split(':')[0]);
      return Math.max(0, endHour - startHour);
    }
    return 0;
  }

  get estimatedCost(): number {
    if (this.selectedRoom && this.duration > 0) {
      return this.selectedRoom.rate_per_hour * this.duration;
    }
    return 0;
  }

  get walletBalance(): number {
    return this.wallet?.balance || 0;
  }

  get canUseWallet(): boolean {
    return this.walletBalance > 0;
  }

  get maxWalletUsable(): number {
    return Math.min(this.walletBalance, this.getTotalCost());
  }

  get finalAmountToPay(): number {
    if (this.useWallet) {
      return Math.max(0, this.getTotalCost() - this.walletAmountToUse);
    }
    return this.getTotalCost();
  }

  get isPaymentComplete(): boolean {
    const totalCost = this.getTotalCost();
    if (totalCost === 0) return true;

    if (this.useWallet && this.walletAmountToUse >= totalCost) {
      return this.walletPaymentCompleted;
    }

    if (this.useWallet && this.walletAmountToUse > 0 && this.walletAmountToUse < totalCost) {
      return this.walletPaymentCompleted && this.otherPaymentCompleted;
    }

    return this.otherPaymentCompleted;
  }

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private roomService: RoomService,
    private bookingService: BookingService,
    private authService: AuthService,
    private walletService: WalletService,
    private cd: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.generateTimeSlots();
    this.setMinDate();

    const roomId = this.route.snapshot.paramMap.get('roomId');
    if (roomId) {
      this.loadRoomDetails(+roomId);
    } else {
      this.error = 'Invalid room ID';
      this.cd.detectChanges();
    }

    // Check if room data passed via navigation state
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras?.state) {
      const room = navigation.extras.state['room'];
      if (room) {
        this.selectedRoom = room;
        this.cd.detectChanges();
      }
    }

    // Pre-fill user data if available
    this.prefillUserData();
  }

  initializeForm(): void {
    this.bookingForm = this.fb.group({
      date: ['', Validators.required],
      checkInTime: ['', Validators.required],
      checkOutTime: ['', Validators.required],
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      address: ['', [Validators.required, Validators.minLength(10)]],
      purpose: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  generateTimeSlots(): void {
    for (let hour = 8; hour <= 22; hour++) {
      const time = `${hour.toString().padStart(2, '0')}:00`;
      this.timeSlots.push(time);
    }
  }

  setMinDate(): void {
    const today = new Date();
    today.setDate(today.getDate() + 1); // Minimum tomorrow
    this.minDate = today.toISOString().split('T')[0];
  }

  prefillUserData(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.bookingForm.patchValue({
        firstName: (user as any).first_name || '',
        lastName: (user as any).last_name || '',
        email: user.email || ''
      });
    }
  }

  loadRoomDetails(roomId: number): void {
    this.loading = true;
    this.error = '';
    this.cd.detectChanges();

    this.roomService.getRoomById(roomId).subscribe({
      next: (room) => {
        this.selectedRoom = room;
        this.loading = false;
        this.loadAddons(roomId);
        this.cd.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading room:', err);
        this.error = 'Failed to load room details. Please try again.';
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }

  loadAddons(roomId: number): void {
    this.roomService.getAddonsByRoom(roomId).subscribe({
      next: (addons) => {
        this.availableAddons = addons;
        console.log('Loaded addons for room', roomId, ':', addons);
        this.cd.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading addons:', err);
        // Don't show error, just continue without addons
        this.availableAddons = [];
      }
    });
  }

  loadWalletBalance(): void {
    this.walletLoading = true;
    this.walletService.getWalletBalance().subscribe({
      next: (wallet) => {
        this.wallet = wallet;
        this.walletLoading = false;
        // Auto-calculate wallet amount to use
        if (wallet.balance > 0) {
          this.walletAmountToUse = Math.min(wallet.balance, this.getTotalCost());
        }
        this.cd.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading wallet:', err);
        this.walletLoading = false;
        this.wallet = null;
        this.cd.detectChanges();
      }
    });
  }

  checkAvailability(): void {
    const date = this.bookingForm.get('date')?.value;
    const checkInTime = this.bookingForm.get('checkInTime')?.value;
    const checkOutTime = this.bookingForm.get('checkOutTime')?.value;

    // Only check if all required fields are filled and we have a room
    if (!date || !checkInTime || !checkOutTime || !this.selectedRoom) {
      this.availabilityChecked = false;
      return;
    }

    // Validate time order
    if (checkOutTime <= checkInTime) {
      this.availabilityError = 'Check-out time must be after check-in time';
      this.availabilityChecked = false;
      return;
    }

    this.checkingAvailability = true;
    this.availabilityError = '';
    this.availabilityChecked = false;

    this.roomService.checkAvailability(this.selectedRoom.id!, date, checkInTime, checkOutTime)
      .subscribe({
        next: (response: any) => {
          this.checkingAvailability = false;
          if (response.available) {
            this.availabilityError = '';
            this.availabilityChecked = true;
            console.log('Room is available:', response.message);
          } else {
            this.availabilityError = response.message || response.error || 'This time slot is not available';
            this.availabilityChecked = false;
            console.log('Room not available:', response);
          }
          this.cd.detectChanges();
        },
        error: (err: any) => {
          console.error('Error checking availability:', err);
          this.availabilityError = 'Error checking availability. Please try again.';
          this.checkingAvailability = false;
          this.availabilityChecked = false;
          this.cd.detectChanges();
        }
      });
  }

  canProceed(): boolean {
    switch (this.currentStep) {
      case 1:
        return (this.bookingForm.get('date')?.valid ?? false) &&
          (this.bookingForm.get('checkInTime')?.valid ?? false) &&
          (this.bookingForm.get('checkOutTime')?.valid ?? false) &&
          this.duration > 0 &&
          !this.availabilityError && // No collision detected
          this.availabilityChecked; // Availability has been checked
      case 2:
        return (this.bookingForm.get('firstName')?.valid ?? false) &&
          (this.bookingForm.get('lastName')?.valid ?? false) &&
          (this.bookingForm.get('email')?.valid ?? false) &&
          (this.bookingForm.get('phone')?.valid ?? false) &&
          (this.bookingForm.get('address')?.valid ?? false) &&
          (this.bookingForm.get('purpose')?.valid ?? false);
      case 3:
        return true; // Add-ons are optional
      case 4:
        return this.termsAccepted;
      case 5:
        return this.isPaymentComplete;
      default:
        return false;
    }
  }

  nextStep(): void {
    console.log('nextStep() called - Current step:', this.currentStep, 'canProceed:', this.canProceed(), 'isNavigating:', this.isNavigating);

    // Prevent double-clicking
    if (this.isNavigating) {
      console.log('Navigation already in progress, ignoring...');
      return;
    }

    if (this.canProceed()) {
      this.isNavigating = true;
      this.steps[this.currentStep - 1].completed = true;
      this.currentStep++;
      console.log('Moving to step:', this.currentStep);

      // Load wallet balance when entering payment step
      if (this.currentStep === 5) {
        this.loadWalletBalance();
      }

      // Reset navigation flag after a short delay
      setTimeout(() => {
        this.isNavigating = false;
        console.log('Navigation flag reset');
      }, 300);
    } else {
      // Mark all fields as touched to show errors
      Object.keys(this.bookingForm.controls).forEach(key => {
        this.bookingForm.get(key)?.markAsTouched();
      });
      console.log('Cannot proceed from step:', this.currentStep);
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  incrementAddon(addonId: number): void {
    if (!this.selectedAddons[addonId]) {
      this.selectedAddons[addonId] = 0;
    }
    this.selectedAddons[addonId]++;
  }

  decrementAddon(addonId: number): void {
    if (this.selectedAddons[addonId] && this.selectedAddons[addonId] > 0) {
      this.selectedAddons[addonId]--;
    }
  }

  getAddonsTotal(): number {
    let total = 0;
    Object.keys(this.selectedAddons).forEach(addonId => {
      const addon = this.availableAddons.find(a => a.id === +addonId);
      if (addon && this.selectedAddons[+addonId] > 0) {
        total += addon.price * this.selectedAddons[+addonId];
      }
    });
    return total;
  }

  getTotalCost(): number {
    return this.estimatedCost + this.getAddonsTotal();
  }

  getSelectedAddonsList(): Array<{ name: string; quantity: number; price: number; subtotal: number }> {
    const list: Array<{ name: string; quantity: number; price: number; subtotal: number }> = [];
    Object.keys(this.selectedAddons).forEach(addonId => {
      if (this.selectedAddons[+addonId] > 0) {
        const addon = this.availableAddons.find(a => a.id === +addonId);
        if (addon) {
          list.push({
            name: addon.name,
            quantity: this.selectedAddons[+addonId],
            price: addon.price,
            subtotal: addon.price * this.selectedAddons[+addonId]
          });
        }
      }
    });
    return list;
  }

  // Payment methods
  toggleWalletPayment(): void {
    this.useWallet = !this.useWallet;
    if (this.useWallet) {
      this.walletAmountToUse = this.maxWalletUsable;
    } else {
      this.walletAmountToUse = 0;
      this.walletPaymentCompleted = false;
    }
    this.updateRemainingAmount();
    this.cd.detectChanges();
  }

  updateWalletAmount(event: any): void {
    const value = parseFloat(event.target.value) || 0;
    this.walletAmountToUse = Math.min(Math.max(0, value), this.maxWalletUsable);
    this.updateRemainingAmount();
    this.cd.detectChanges();
  }

  updateRemainingAmount(): void {
    this.remainingAmountToPay = Math.max(0, this.getTotalCost() - this.walletAmountToUse);
  }

  selectPaymentMethod(method: PaymentMethod): void {
    this.selectedPaymentMethod = method;
    this.paymentError = '';
    this.cd.detectChanges();
  }

  processWalletPayment(): void {
    if (!this.useWallet || this.walletAmountToUse <= 0) {
      this.walletPaymentCompleted = true;
      return;
    }

    this.paymentProcessing = true;
    this.paymentError = '';

    this.walletService.processWalletPayment(
      this.walletAmountToUse,
      `Booking payment for ${this.selectedRoom?.name || 'Hall'}`
    ).subscribe({
      next: (response: any) => {
        this.paymentProcessing = false;
        if (response.success) {
          this.walletPaymentCompleted = true;
          this.wallet!.balance = response.wallet_balance;

          // If no remaining amount, payment is complete
          if (response.remaining_amount === 0) {
            this.paymentCompleted = true;
          }
        } else {
          this.paymentError = response.message || 'Wallet payment failed';
        }
        this.cd.detectChanges();
      },
      error: (err: any) => {
        this.paymentProcessing = false;
        this.paymentError = err.error?.detail || 'Failed to process wallet payment';
        this.cd.detectChanges();
      }
    });
  }

  processOtherPayment(): void {
    if (!this.selectedPaymentMethod) {
      this.paymentError = 'Please select a payment method';
      return;
    }

    this.paymentProcessing = true;
    this.paymentError = '';

    // Simulate payment processing (in real app, this would call a payment gateway)
    setTimeout(() => {
      this.paymentProcessing = false;
      this.otherPaymentCompleted = true;
      this.paymentCompleted = true;
      this.cd.detectChanges();
    }, 1500);
  }

  processFullPayment(): void {
    // If using wallet, process wallet payment first
    if (this.useWallet && this.walletAmountToUse > 0 && !this.walletPaymentCompleted) {
      this.processWalletPayment();
      return;
    }

    // If there's remaining amount, process other payment
    if (this.finalAmountToPay > 0 && !this.otherPaymentCompleted) {
      this.processOtherPayment();
      return;
    }
  }

  onSubmit(): void {
    if (!this.isPaymentComplete || !this.selectedRoom || this.submitting) {
      return;
    }

    this.submitting = true;

    // Transform form data to BookingFormData
    const formData: BookingFormData = {
      roomId: this.selectedRoom.id!,
      venueId: this.selectedRoom.venue_id,
      date: this.bookingForm.get('date')?.value,
      checkInTime: this.bookingForm.get('checkInTime')?.value,
      checkOutTime: this.bookingForm.get('checkOutTime')?.value,
      firstName: this.bookingForm.get('firstName')?.value,
      lastName: this.bookingForm.get('lastName')?.value,
      email: this.bookingForm.get('email')?.value,
      phone: this.bookingForm.get('phone')?.value,
      address: this.bookingForm.get('address')?.value,
      purpose: this.bookingForm.get('purpose')?.value,
      selectedAddons: []
    };

    // Add selected addons
    Object.keys(this.selectedAddons).forEach(addonId => {
      if (this.selectedAddons[+addonId] > 0) {
        const addon = this.availableAddons.find(a => a.id === +addonId);
        if (addon) {
          formData.selectedAddons.push({
            addon_id: addon.id!,
            quantity: this.selectedAddons[+addonId],
            name: addon.name,
            price: addon.price
          });
        }
      }
    });

    // Get current user ID
    const user = this.authService.getCurrentUser();
    if (!user || !user.id) {
      alert('User not authenticated. Please log in again.');
      this.submitting = false;
      return;
    }

    // Submit booking
    console.log('Submitting booking with formData:', formData);
    this.bookingService.createBooking(formData, user.id).subscribe({
      next: (booking: any) => {
        console.log('Booking created successfully:', booking);
        this.bookingCode = booking.booking_code || `BK${booking.id}`;
        this.submitting = false;
        this.showSuccessModal = true;
        console.log('Success modal should show, bookingCode:', this.bookingCode);
        this.cd.detectChanges(); // Force change detection
      },
      error: (err: any) => {
        console.error('Booking error:', err);
        alert('Failed to create booking: ' + (err.error?.detail || 'Please try again'));
        this.submitting = false;
        this.cd.detectChanges();
      }
    });
  }

  viewMyBookings(): void {
    this.router.navigate(['/customer/bookings']);
  }

  bookAnother(): void {
    this.router.navigate(['/customer/venues']);
  }

  goToVenues(): void {
    this.router.navigate(['/customer/venues']);
  }

  formatCurrency(amount: number): string {
    return amount.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }
}
