using HayatiArac.Modules.Messaging.Application.Interfaces;
using HayatiArac.Modules.Messaging.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace HayatiArac.Modules.Messaging.Infrastructure.Persistence.Repositories;

public class AdvertSnapshotRepository : IAdvertSnapshotRepository
{
    private readonly MessagingDbContext _context;

    public AdvertSnapshotRepository(MessagingDbContext context)
    {
        _context = context;
    }

    public async Task<AdvertSnapshot?> GetByAdvertIdAsync(Guid advertId, CancellationToken ct = default)
    {
        return await _context.AdvertSnapshots
            .FirstOrDefaultAsync(x => x.AdvertId == advertId, ct);
    }

    public async Task AddAsync(AdvertSnapshot snapshot, CancellationToken ct = default)
    {
        await _context.AdvertSnapshots.AddAsync(snapshot, ct);
    }
}
