import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useCart } from "../lib/cart";
import { formatPrice } from "../data/products";
import { useInteractionLogger } from "../hooks/useInteractionLogger";

import "./Chekcout.css";

export function Checkout() {
    const { items, subtotal, clearCart } = useCart();
    const navigate = useNavigate();
    const { logEvent } = useInteractionLogger();

    const itemCount = items.reduce(
        (total, item) => total + item.quantity,
        0
    );

    // Null until the participant reaches checkout with items.
    const startedAt = useRef<number | null>(null);

    // Failed submissions, and the names of the fields that failed.
    // The values typed into the form are never logged.
    const failedAttempts = useRef(0);
    const failedFields = useRef(new Set<string>());
    const attemptOpen = useRef(false);

    useEffect(() => {
        if (startedAt.current !== null || itemCount === 0) return;

        startedAt.current = Date.now();

        logEvent("checkout_started", {
            details: { itemCount, total: subtotal },
        });
    }, [itemCount, subtotal, logEvent]);

    // The browser reports every invalid field separately,
    // so group the ones from the same submission together.
    function handleInvalid(event: React.FormEvent<HTMLFormElement>) {
        failedFields.current.add((event.target as HTMLInputElement).id);

        if (attemptOpen.current) return;

        attemptOpen.current = true;
        failedAttempts.current += 1;

        setTimeout(() => {
            attemptOpen.current = false;
        }, 0);
    }

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        address: "",
        city: "",
        postcode: "",
        cardNumber: "",
        expiry: "",
        cvv: "",
    });

    function updateField(
        field: keyof typeof form,
        value: string
    ) {
        setForm({
            ...form,
            [field]: value,
        });
    }

    function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        const order = {
            orderNumber: `MODE-${Date.now().toString().slice(-6)}`,
            customerName: `${form.firstName} ${form.lastName}`.trim(),
            email: form.email,
            items,
            total: subtotal,
        };

        logEvent("checkout_completed", {
            details: {
                orderNumber: order.orderNumber,
                itemCount,
                total: subtotal,
                errorCount: failedAttempts.current,
                errorFields: [...failedFields.current].join(","),
                durationMs:
                    Date.now() - (startedAt.current ?? Date.now()),
            },
        });

        clearCart();

        navigate("/order-confirmation", { state: order });
    }

    if (items.length === 0) {
        return (
            <main className="checkout-empty">
                <h1>Your cart is empty</h1>
                <p>Add some products before checking out.</p>
            </main>
        );
    }

    return (
        <main className="checkout-page">
            <div className="checkout-heading">
                <p>Checkout</p>
                <h1>Complete your order</h1>
            </div>

            <div className="checkout-layout">
                <form
                    className="checkout-form"
                    onSubmit={handleSubmit}
                    onInvalidCapture={handleInvalid}
                >
                    <section className="checkout-section">
                        <h2>Contact information</h2>

                        <div className="checkout-grid">
                            <div className="field">
                                <label htmlFor="firstName">
                                    First name
                                </label>

                                <input
                                    id="firstName"
                                    required
                                    value={form.firstName}
                                    onChange={(e) =>
                                        updateField(
                                            "firstName",
                                            e.target.value
                                        )
                                    }
                                />
                            </div>

                            <div className="field">
                                <label htmlFor="lastName">
                                    Last name
                                </label>

                                <input
                                    id="lastName"
                                    required
                                    value={form.lastName}
                                    onChange={(e) =>
                                        updateField(
                                            "lastName",
                                            e.target.value
                                        )
                                    }
                                />
                            </div>
                        </div>

                        <div className="field">
                            <label htmlFor="email">
                                Email
                            </label>

                            <input
                                id="email"
                                type="email"
                                required
                                value={form.email}
                                onChange={(e) =>
                                    updateField(
                                        "email",
                                        e.target.value
                                    )
                                }
                            />
                        </div>
                    </section>

                    <section className="checkout-section">
                        <h2>Delivery details</h2>

                        <div className="field">
                            <label htmlFor="address">
                                Address
                            </label>

                            <input
                                id="address"
                                required
                                value={form.address}
                                onChange={(e) =>
                                    updateField(
                                        "address",
                                        e.target.value
                                    )
                                }
                            />
                        </div>

                        <div className="checkout-grid">
                            <div className="field">
                                <label htmlFor="city">
                                    City
                                </label>

                                <input
                                    id="city"
                                    required
                                    value={form.city}
                                    onChange={(e) =>
                                        updateField(
                                            "city",
                                            e.target.value
                                        )
                                    }
                                />
                            </div>

                            <div className="field">
                                <label htmlFor="postcode">
                                    Postcode
                                </label>

                                <input
                                    id="postcode"
                                    required
                                    value={form.postcode}
                                    onChange={(e) =>
                                        updateField(
                                            "postcode",
                                            e.target.value
                                        )
                                    }
                                />
                            </div>
                        </div>
                    </section>

                    <section className="checkout-section">
                        <h2>Payment</h2>

                        <p className="checkout-note">
                            Test checkout only. No real payment will be processed.
                        </p>

                        <div className="field">
                            <label htmlFor="cardNumber">
                                Card number
                            </label>

                            <input
                                id="cardNumber"
                                required
                                inputMode="numeric"
                                placeholder="1234 5678 9012 3456"
                                value={form.cardNumber}
                                onChange={(e) =>
                                    updateField(
                                        "cardNumber",
                                        e.target.value
                                    )
                                }
                            />
                        </div>

                        <div className="checkout-grid">
                            <div className="field">
                                <label htmlFor="expiry">
                                    Expiry
                                </label>

                                <input
                                    id="expiry"
                                    required
                                    placeholder="MM/YY"
                                    value={form.expiry}
                                    onChange={(e) =>
                                        updateField(
                                            "expiry",
                                            e.target.value
                                        )
                                    }
                                />
                            </div>

                            <div className="field">
                                <label htmlFor="cvv">
                                    CVV
                                </label>

                                <input
                                    id="cvv"
                                    required
                                    inputMode="numeric"
                                    placeholder="123"
                                    value={form.cvv}
                                    onChange={(e) =>
                                        updateField(
                                            "cvv",
                                            e.target.value
                                        )
                                    }
                                />
                            </div>
                        </div>
                    </section>

                    <button type="submit" className="place-order-button">
                        Place Order
                    </button>
                </form>

                <aside className="checkout-summary">
                    <h2>Order Summary</h2>

                    <div className="checkout-items">
                        {items.map((item) => (
                            <div
                                className="checkout-item"
                                key={`${item.product.id}-${item.size}`}
                            >
                                <img
                                    src={item.product.image}
                                    alt={item.product.name}
                                />

                                <div className="checkout-item-info">
                                    <p>{item.product.name}</p>

                                    <span>
                                        Size: {item.size} · Qty:{" "}
                                        {item.quantity}
                                    </span>
                                </div>

                                <strong>
                                    {formatPrice(
                                        item.product.price *
                                        item.quantity
                                    )}
                                </strong>
                            </div>
                        ))}
                    </div>

                    <div className="checkout-summary-row">
                        <span>Subtotal</span>
                        <span>{formatPrice(subtotal)}</span>
                    </div>

                    <div className="checkout-summary-row">
                        <span>Delivery</span>
                        <span>Free</span>
                    </div>

                    <div className="checkout-total">
                        <span>Total</span>
                        <span>{formatPrice(subtotal)}</span>
                    </div>
                </aside>
            </div>
        </main>
    );
}