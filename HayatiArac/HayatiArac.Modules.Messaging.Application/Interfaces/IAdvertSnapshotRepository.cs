using HayatiArac.Modules.Messaging.Domain.Entities;

namespace HayatiArac.Modules.Messaging.Application.Interfaces;

public interface IAdvertSnapshotRepository
{
    Task<AdvertSnapshot?> GetByAdvertIdAsync(Guid advertId, CancellationToken ct = default);
    Task AddAsync(AdvertSnapshot snapshot, CancellationToken ct = default);
}
