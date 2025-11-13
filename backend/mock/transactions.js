const transactions = [
    {
        id: 1,
        amount: 1000,
        currency: 'USD',
        status: 'completed',
        createdAt: '2023-10-01T12:00:00Z',
        updatedAt: '2023-10-01T12:00:00Z',
        customerId: 1,
        marchandId: 1,
    },
    {
        id: 2,
        amount: 2000,
        currency: 'USD',
        status: 'completed',
        createdAt: '2023-10-02T12:00:00Z',
        updatedAt: '2023-10-02T12:00:00Z',
        customerId: 2,
        marchandId: 1,
    },  
    {
        id: 3,
        amount: 1500,
        currency: 'USD',
        status: 'failed',
        createdAt: '2023-10-03T12:00:00Z',
        updatedAt: '2023-10-03T12:00:00Z',
        customerId: 1,
        marchandId: 2,
    },
]

module.exports = transactions;