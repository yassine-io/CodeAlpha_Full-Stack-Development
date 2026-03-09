import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { CartItem, OrderRequest } from '../../models/app.models';

type PaymentMethod = 'card' | 'paypal' | 'applepay' | 'amazonpay';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.html',
  styleUrls: ['./checkout.css']
})
export class Checkout implements OnInit {
  cartItems: CartItem[] = [];
  totalDisplay = 0;

  selectedPaymentMethod: PaymentMethod = 'card';

  paymentInfo = {
    cardName: '',
    cardNumber: '',
    expiryDate: '',
    cvv: ''
  };

  isLoading = false;
  processingStep = '';
  errorMessage = '';
  successMessage = '';

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router
  ) { }

  ngOnInit() {
    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
      this.totalDisplay = this.cartService.getTotal();
    });
  }

  selectPaymentMethod(method: PaymentMethod) {
    this.selectedPaymentMethod = method;
    this.errorMessage = '';
  }

  isMasterCardValid(number: string): boolean {
    const cleanNumber = number.replace(/\s+/g, '');
    return /^5[1-5][0-9]{14}$/.test(cleanNumber) || /^2(?:2(?:2[1-9]|[3-9][0-9])|[3-6][0-9][0-9]|7(?:[01][0-9]|20))[0-9]{12}$/.test(cleanNumber);
  }

  isVisaValid(number: string): boolean {
    const cleanNumber = number.replace(/\s+/g, '');
    return /^4[0-9]{12}(?:[0-9]{3})?$/.test(cleanNumber);
  }

  processPaymentSimulation() {
    this.errorMessage = '';

    if (this.cartItems.length === 0) {
      this.errorMessage = 'Votre panier est vide.';
      return;
    }

    if (this.selectedPaymentMethod === 'card') {
      const cleanNum = this.paymentInfo.cardNumber.replace(/\s+/g, '');
      if (!this.isMasterCardValid(cleanNum) && !this.isVisaValid(cleanNum)) {
        this.errorMessage = 'Numéro de carte invalide. Veuillez utiliser une carte Visa ou MasterCard.';
        return;
      }
      if (!this.paymentInfo.cardName || !this.paymentInfo.expiryDate || !this.paymentInfo.cvv) {
        this.errorMessage = 'Veuillez remplir tous les champs de la carte.';
        return;
      }
    }

    this.isLoading = true;
    this.processingStep = 'Initialisation du paiement sécurisé...';

    // Simulate payment gateway delay
    setTimeout(() => {
      this.processingStep = `Connexion avec ${this.getPaymentMethodName()}...`;

      setTimeout(() => {
        this.processingStep = 'Vérification des fonds...';

        setTimeout(() => {
          this.finalizeOrder();
        }, 1500);

      }, 1500);

    }, 1000);
  }

  private getPaymentMethodName(): string {
    switch (this.selectedPaymentMethod) {
      case 'card': return 'Stripe';
      case 'paypal': return 'PayPal';
      case 'applepay': return 'Apple Pay';
      case 'amazonpay': return 'Amazon Pay';
    }
  }

  private finalizeOrder() {
    const orderRequest: OrderRequest = {
      items: this.cartItems.map(item => ({
        productId: item.product.id,
        quantity: item.quantity
      }))
    };

    this.orderService.createOrder(orderRequest).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.successMessage = `Paiement réussi via ${this.getPaymentMethodName()} ! Commande validée.`;
        this.cartService.clearCart();
        setTimeout(() => {
          this.router.navigate(['/products']);
        }, 3500);
      },
      error: (err: any) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Erreur lors du traitement de la commande sur le serveur.';
        console.error(err);
      }
    });
  }
}
