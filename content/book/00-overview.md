# The Silk book

Build an inventory program for a shop. Two customers each want two items, but only three are in stock. The program must refuse the second order without changing the count.

After [installing Silk](/docs/get-started/install), create a new project.

```sh
silk init shop
cd shop
```

Work in this directory throughout the book. Each chapter gives the complete contents of the files you change.

1. [Values and functions](/docs/book/values-and-functions) checks whether an order fits.
2. [Ownership](/docs/book/ownership) updates a shelf through a mutable borrow.
3. [Tests](/docs/book/tests) checks that a refused order leaves one item.
4. [Modules](/docs/book/modules) separates the stock rules from the user interface.
