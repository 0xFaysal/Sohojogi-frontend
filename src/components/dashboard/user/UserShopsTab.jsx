"use client";

import { ChatWithShopButton } from "@/components/chat";

export function UserShopsTab({ trustedShops, user }) {

    return (
        <div className="space-y-6">
            <div className="dash-element">
                <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-logo)" }}>
                    Trusted Shops
                </h1>
                <p className="text-text-secondary">
                    Shops where you can use your Sohojogi credit.
                </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {trustedShops.map((shop) => (
                    <div key={shop.id} className="dash-element p-6 bg-surface rounded-2xl border border-border hover:border-purple-500/50 transition-all">
                        <div className="flex items-start gap-4 mb-4">
                            <div className="w-14 h-14 rounded-xl bg-linear-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-2xl">
                                {shop.category === "grocery" && "🛒"}
                                {shop.category === "pharmacy" && "💊"}
                                {shop.category === "electronics" && "📱"}
                                {shop.category === "clothing" && "👗"}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-semibold">{shop.shopName}</h3>
                                <p className="text-sm text-text-secondary capitalize">{shop.category}</p>
                            </div>
                            {shop.isVerified && (
                                <span className="text-green-400">✓</span>
                            )}
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-text-secondary">Rating</span>
                                <span>⭐ {shop.rating}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-text-secondary">Address</span>
                                <span className="text-right text-xs">{shop.address.split(',')[0]}</span>
                            </div>
                        </div>
                        <div className="flex gap-2 mt-4">
                            <button className="flex-1 py-2 bg-surface-alt border border-border text-text rounded-xl text-sm font-medium hover:border-purple-500/50 transition-all">
                                View Shop
                            </button>
                            <ChatWithShopButton
                                shopId={shop.id}
                                shopName={shop.shopName}
                                currentUserId={user.id}
                                variant="secondary"
                                className="flex-1"
                            />
                        </div>
                    </div>
                ))}
            </div>

            {/* Browse More */}
            <div className="dash-element text-center p-8 bg-surface rounded-2xl border border-dashed border-border">
                <p className="text-4xl mb-4">🔍</p>
                <h3 className="font-semibold mb-2">Discover More Shops</h3>
                <p className="text-text-secondary text-sm mb-4">
                    Find verified shops near you that accept Sohojogi credit.
                </p>
                <button className="px-6 py-2 bg-surface-alt border border-border rounded-xl text-sm font-medium hover:border-purple-500/50 transition-all">
                    Browse Shops
                </button>
            </div>
        </div>
    );
}
