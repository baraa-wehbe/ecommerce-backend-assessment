export const calculateProfitPercentage = (cost, price) => {
  const normalizedCost = Number(cost);
  const normalizedPrice = Number(price);

  if (normalizedCost <= 0) {
    return 0;
  }

  return Number((((normalizedPrice - normalizedCost) / normalizedCost) * 100).toFixed(2));
};

export const attachProfitPercentage = (product) => ({
  ...product,
  cost: Number(product.cost),
  price: Number(product.price),
  quantity: Number(product.quantity),
  profit_percentage: calculateProfitPercentage(product.cost, product.price)
});