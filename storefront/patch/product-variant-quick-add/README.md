# Product variant quick add

The storefront source changes are applied under `storefront/src`. The patch
file in `patches/` records those changes for reuse on a clean copy of the
repository.

From the repository root, apply it with:

```powershell
git apply storefront/patch/product-variant-quick-add/patches/product-variant-quick-add.patch
```

Variant product cards keep an **Add to cart** button that opens a picker. The
picker requests the latest options and inventory from Medusa when opened,
disables unavailable combinations, and adds the selected variant. Cards show
the lowest calculated price with **From** only when variant prices differ. The
view-product fallback shares the same button styling as add-to-cart actions.
